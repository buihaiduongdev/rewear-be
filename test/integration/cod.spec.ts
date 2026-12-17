import { randomUUID } from 'node:crypto';

import { CategoryFactory } from '@/database/factories/category.factory';
import { ProductFactory } from '@/database/factories/product.factory';
import { ShopMemberFactory } from '@/database/factories/shop-member.factory';
import { ShopFactory } from '@/database/factories/shop.factory';
import { UserFactory } from '@/database/factories/user.factory';
import {
  type IPaymentGatewayProvider,
  PaymentGatewayService,
} from '@/infrastructure/payment';
import { ShippingService } from '@/infrastructure/shipping';
import { CartService } from '@/modules/cart/cart.service';
import { Category } from '@/modules/category/entities';
import { CheckoutService } from '@/modules/checkout/checkout.service';
import { CheckoutOrder } from '@/modules/checkout/entities/checkout-order.entity';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import { ShippingQuoteService } from '@/modules/checkout/shipping-quote.service';
import { CodService } from '@/modules/cod/cod.service';
import { CoinService } from '@/modules/coins/coin.service';
import {
  CoinAccount,
  CoinOrderDebit,
  CoinReservation,
} from '@/modules/coins/entities';
import { OutboxService } from '@/modules/event/outbox.service';
import { ProductModeration } from '@/modules/moderation/entities';
import { Order } from '@/modules/order/entities';
import { OrderService } from '@/modules/order/order.service';
import { PaymentAttempt } from '@/modules/payment/entities';
import { PaymentPricing } from '@/modules/payment/payment.pricing';
import { PaymentService } from '@/modules/payment/payment.service';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { ShopFinanceService } from '@/modules/shop-finance/shop-finance.service';
import { ShopMember } from '@/modules/shop/entities';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';
import { WALLET_TRANSACTION_TYPE } from '@/modules/wallet/constants/wallet.constant';
import { WalletTransaction } from '@/modules/wallet/entities';
import { WalletService } from '@/modules/wallet/wallet.service';

import { createTestDatabase } from '../support/database';
import type { TestDatabase } from '../support/database';
import { createShopWithLogo } from '../support/shop-fixture';

describe('COD placement and reservations (PostgreSQL)', () => {
  let database: TestDatabase;
  let cod: CodService;
  let orders: OrderService;
  const carrier = {
    quote: jest
      .fn()
      .mockResolvedValue({ fee: 30000, estimatedDeliveryAt: null }),
  };
  beforeAll(async () => {
    database = await createTestDatabase();
    const db = database.dataSource;
    const pricing = new PaymentPricing(
      new ShippingQuoteService(
        db.getRepository(Checkout),
        carrier as unknown as ShippingService,
      ),
    );
    const outbox = new OutboxService();
    const coins = new CoinService(db);
    orders = new OrderService(db, new WalletService(db), outbox, coins);
    cod = new CodService(
      db,
      pricing,
      outbox,
      coins,
      orders,
      new ShopFinanceService(db),
    );
  });
  afterAll(async () => database?.destroy());

  async function fixture(existingBuyer?: User, existingCheckout?: Checkout) {
    const db = database.dataSource;

    const buyer =
      existingBuyer ??
      (await db.getRepository(User).save(
        new UserFactory().build({
          role: UserRole.ADMIN,
          password: 'unused',
        }),
      ));
    const owner = await db.getRepository(User).save(
      new UserFactory().build({
        role: UserRole.USER,
        password: 'unused',
      }),
    );
    const shop = await createShopWithLogo(db, new ShopFactory().build());
    await db
      .getRepository(ShopMember)
      .save(
        new ShopMemberFactory().build({ shopId: shop.id, userId: owner.id }),
      );
    const category = await db
      .getRepository(Category)
      .save(new CategoryFactory().build());
    const product = await db.getRepository(Product).save(
      new ProductFactory().build({
        shopId: shop.id,
        categoryId: category.id,
      }),
    );
    await db.getRepository(ProductModeration).save({
      productId: product.id,
      version: 1,
      reason: null,
    });
    const address = {
      recipientName: 'Buyer',
      phone: '0912345678',
      addressLine1: 'Test',
      addressLine2: null,
      countryCode: 'VN',
      provinceId: 202,
      provinceName: 'HCM',
      districtId: 1442,
      districtName: 'District 1',
      wardCode: '20101',
      wardName: 'Ward',
      postalCode: null,
      deliveryInstructions: null,
    };
    await db.getRepository(PickupLocation).save({
      ghnShopId: Math.floor(Math.random() * 900000) + 100000,
      ghnSyncStatus: 'CONNECTED',
      shopId: shop.id,
      contactName: 'Shop',
      phone: address.phone,
      addressLine1: 'Pickup',
      countryCode: 'VN',
      provinceId: 202,
      provinceName: 'HCM',
      districtId: 1442,
      districtName: 'District 1',
      wardCode: '20101',
      wardName: 'Ward',
    });
    const checkout = await db.getRepository(Checkout).save({
      ...existingCheckout,
      buyerId: buyer.id,
      requestId: existingCheckout?.requestId ?? randomUUID(),
      addressId: existingCheckout?.addressId ?? randomUUID(),
      requestedProductIds: [
        ...(existingCheckout?.requestedProductIds ?? []),
        product.id,
      ],
      address,
      status: 'HELD',
      expiresAt: new Date(Date.now() + 600000),
      removedItems: [],
    });
    await db.getRepository(Product).update(product.id, {
      status: ProductStatus.HELD,
      reservationId: checkout.id,
      heldUntil: checkout.expiresAt,
    });
    await db.getRepository(CheckoutOrder).save({
      checkoutId: checkout.id,
      shopId: shop.id,
      address,
      subtotal: 200000,
      shippingFee: null,
      items: [
        {
          productId: product.id,
          title: 'Jacket',
          price: 200000,
          size: null,
          condition: 'GOOD',
          coverUrl: null,
          shippingPackage: {
            weightGrams: 500,
            lengthCm: 30,
            widthCm: 20,
            heightCm: 5,
          },
        },
      ],
    });
    return { db, buyer, owner, shop, product, checkout };
  }

  it('commits coins to COD order holds and keeps collection net without spending before collection', async () => {
    const f = await fixture();
    await f.db.getRepository(CoinAccount).save({
      userId: f.buyer.id,
      balance: 20000,
    });
    await new CheckoutService(
      f.db.getRepository(Checkout),
      {} as CartService,
      new CoinService(f.db),
    ).selectCoins(f.buyer.id, f.checkout.id, {
      requestId: randomUUID(),
      amount: 20000,
    });
    const [order] = await cod.place(f.buyer.id, f.checkout.id, {
      expectedTotal: 210000,
    });
    expect(order).toMatchObject({
      subtotal: 200000,
      shippingFee: 30000,
      total: 210000,
      coinDiscount: 20000,
    });
    expect(
      await f.db.getRepository(CoinOrderDebit).countBy({ orderId: order.id }),
    ).toBe(0);
    expect(
      await f.db
        .getRepository(CoinReservation)
        .findOneByOrFail({ orderId: order.id, state: 'COD' }),
    ).toMatchObject({ amount: 20000, expiresAt: null });
    await f.db
      .getRepository(Checkout)
      .update(f.checkout.id, { expiresAt: new Date(Date.now() - 1000) });
    await new CheckoutService(
      f.db.getRepository(Checkout),
      {} as CartService,
      new CoinService(f.db),
    ).expire();
    expect(
      await f.db
        .getRepository(CoinAccount)
        .findOneByOrFail({ userId: f.buyer.id }),
    ).toMatchObject({ balance: 0, heldBalance: 20000 });
  });

  it('places one COD order once, keeps stock locked beyond checkout expiry and never credits unpaid money', async () => {
    const f = await fixture();
    const [first, repeat] = await Promise.all([
      cod.place(f.buyer.id, f.checkout.id, { expectedTotal: 230000 }),
      cod.place(f.buyer.id, f.checkout.id, { expectedTotal: 230000 }),
    ]);
    expect(first[0].id).toBe(repeat[0].id);
    expect(first[0].paymentMethod).toBe('COD');
    expect(first[0].paymentId).toBeNull();
    expect(first[0].total).toBe(230000);
    await f.db
      .getRepository(Checkout)
      .update(f.checkout.id, { expiresAt: new Date(Date.now() - 1) });
    await new CheckoutService(
      f.db.getRepository(Checkout),
      {} as CartService,
      new CoinService(f.db),
    ).expire();
    expect(
      (await f.db.getRepository(Product).findOneByOrFail({ id: f.product.id }))
        .reservedOrderId,
    ).toBe(first[0].id);
    await orders.reject(f.owner.id, f.shop.id, first[0].id, {
      reason: 'Cannot fulfil',
    });
    expect((await new WalletService(f.db).mine(f.buyer.id, {})).balance).toBe(
      0,
    );
    expect(
      (await f.db.getRepository(Product).findOneByOrFail({ id: f.product.id }))
        .status,
    ).toBe(ProductStatus.ACTIVE);
  });

  it('replays the committed COD order when an overlapping shipping quote finishes after placement', async () => {
    const f = await fixture();
    let releaseFirst!: () => void;
    let releaseSecond!: () => void;
    let started!: () => void;
    const bothQuoting = new Promise<void>((resolve) => {
      started = resolve;
    });
    const response = { fee: 30000, estimatedDeliveryAt: null };
    carrier.quote.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          releaseFirst = () => resolve(response);
        }),
    );
    carrier.quote.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          releaseSecond = () => resolve(response);
          started();
        }),
    );
    const first = cod.place(f.buyer.id, f.checkout.id, {
      expectedTotal: 230000,
    });
    const second = cod.place(f.buyer.id, f.checkout.id, {
      expectedTotal: 230000,
    });
    await bothQuoting;
    releaseFirst();
    const placed = await Promise.race([first, second]);
    releaseSecond();
    const results = await Promise.all([first, second]);
    expect(results.map((orders) => orders[0].id)).toEqual([
      placed[0].id,
      placed[0].id,
    ]);
    expect(
      await f.db.getRepository(Order).countBy({ checkoutId: f.checkout.id }),
    ).toBe(1);
  });

  it('blocks COD while an earlier PayOS attempt is unresolved', async () => {
    const f = await fixture();
    await f.db.getRepository(PaymentAttempt).save({
      checkoutId: f.checkout.id,
      buyerId: f.buyer.id,
      requestId: randomUUID(),
      amount: 230000,
      orders: [],
      state: 'UNKNOWN',
      nextQueryAt: new Date(),
    });
    await expect(
      cod.place(f.buyer.id, f.checkout.id, { expectedTotal: 230000 }),
    ).rejects.toThrow('Resolve the previous payment');
    expect(
      await f.db.getRepository(Order).countBy({ checkoutId: f.checkout.id }),
    ).toBe(0);
  });

  it('limits active COD orders to five', async () => {
    const first = await fixture();
    for (let i = 0; i < 5; i++) {
      const f = i === 0 ? first : await fixture(first.buyer);
      const [order] = await cod.place(f.buyer.id, f.checkout.id, {
        expectedTotal: 230000,
      });
      await orders.accept(f.owner.id, f.shop.id, order.id);
    }
    const next = await fixture(first.buyer);
    await expect(
      cod.place(first.buyer.id, next.checkout.id, { expectedTotal: 230000 }),
    ).rejects.toThrow('Active order limit reached');
  });

  async function multiShopCheckout(activeOrders: number) {
    const first = await fixture();
    for (let i = 0; i < activeOrders; i++) {
      const f = i === 0 ? first : await fixture(first.buyer);
      await cod.place(f.buyer.id, f.checkout.id, { expectedTotal: 230000 });
    }
    const firstShop = await fixture(first.buyer);
    return fixture(first.buyer, firstShop.checkout);
  }

  it('allows a two-shop COD checkout when the buyer has three active orders', async () => {
    const { buyer, checkout, db } = await multiShopCheckout(3);
    await expect(
      cod.place(buyer.id, checkout.id, { expectedTotal: 460000 }),
    ).resolves.toHaveLength(2);
    expect(
      await db.getRepository(Order).countBy({
        buyerId: buyer.id,
        paymentMethod: 'COD',
      }),
    ).toBe(5);
  });

  it('rejects a two-shop COD checkout when the buyer has four active orders', async () => {
    const { buyer, checkout, db } = await multiShopCheckout(4);
    await expect(
      cod.place(buyer.id, checkout.id, { expectedTotal: 460000 }),
    ).rejects.toThrow('Active order limit reached');
    expect(
      await db.getRepository(Order).countBy({ checkoutId: checkout.id }),
    ).toBe(0);
    expect(
      await db.getRepository(Checkout).findOneBy({ id: checkout.id }),
    ).toMatchObject({ status: 'HELD' });
  });

  it('refunds late PayOS capture after switching a failed attempt to COD without touching COD stock', async () => {
    const f = await fixture();
    const pricing = new PaymentPricing(
      new ShippingQuoteService(
        f.db.getRepository(Checkout),
        carrier as unknown as ShippingService,
      ),
    );
    const gateway = {
      createPaymentLink: async (input: { orderCode: number }) => ({
        orderCode: input.orderCode,
        paymentLinkId: 'plink-1',
        status: 'CANCELLED',
        checkoutUrl: 'https://pay.payos.vn/web/plink-1',
        qrCode: 'qr',
      }),
    } as unknown as IPaymentGatewayProvider;
    const payments = new PaymentService(
      f.db,
      new PaymentGatewayService(gateway),
      pricing,
      new OutboxService(),
      new CoinService(f.db),
      new WalletService(f.db),
    );
    const failed = await payments.create(f.buyer.id, f.checkout.id, {
      requestId: randomUUID(),
    });
    expect(failed.state).toBe('FAILED');
    const savedAttempt = await f.db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: failed.id });
    const [order] = await cod.place(f.buyer.id, f.checkout.id, {
      expectedTotal: 230000,
    });
    await payments.applyResult(failed.id, {
      orderCode: Number(savedAttempt.providerOrderCode),
      status: 'PAID',
      amount: 230000,
      amountPaid: 230000,
      providerTransId: 'FT987654321',
    });
    expect(
      await f.db.getRepository(WalletTransaction).countBy({
        paymentId: failed.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toBe(1);
    expect(
      (await f.db.getRepository(Product).findOneByOrFail({ id: f.product.id }))
        .reservedOrderId,
    ).toBe(order.id);
    expect(
      (await f.db.getRepository(Order).findOneByOrFail({ id: order.id }))
        .status,
    ).toBe('pending');
    expect((await new WalletService(f.db).mine(f.buyer.id, {})).balance).toBe(
      230000,
    );
  });

  it('serializes buyer cancellation and seller acceptance with no refund and no double stock release', async () => {
    const f = await fixture();
    const [order] = await cod.place(f.buyer.id, f.checkout.id, {
      expectedTotal: 230000,
    });
    const result = await Promise.allSettled([
      orders.cancelCodPending(f.buyer.id, order.id),
      orders.accept(f.owner.id, f.shop.id, order.id),
    ]);
    expect(
      result.filter((item) => item.status === 'fulfilled').length,
    ).toBeGreaterThanOrEqual(1);
    const saved = await f.db
      .getRepository(Order)
      .findOneByOrFail({ id: order.id });
    expect(saved.status).toBe('cancelled');
    const savedProduct = await f.db
      .getRepository(Product)
      .findOneByOrFail({ id: f.product.id });
    expect(savedProduct.status).toBe(ProductStatus.ACTIVE);
    expect(savedProduct.reservedOrderId).toBeNull();
    const wallet = await new WalletService(f.db).mine(f.buyer.id, {});
    expect(wallet.balance).toBe(0);
  });

  it('blocks new COD orders for 48 hours after five buyer-cancelled COD orders', async () => {
    const first = await fixture();
    for (let i = 0; i < 5; i++) {
      const f = i === 0 ? first : await fixture(first.buyer);
      const [order] = await cod.place(f.buyer.id, f.checkout.id, {
        expectedTotal: 230000,
      });
      await orders.cancelCodPending(f.buyer.id, order.id);
    }
    const next = await fixture(first.buyer);
    await expect(
      cod.place(first.buyer.id, next.checkout.id, { expectedTotal: 230000 }),
    ).rejects.toThrow('COD is temporarily restricted');
  });
});
