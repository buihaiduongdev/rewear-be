import { randomUUID } from 'node:crypto';

import { EntityNotFoundError } from 'typeorm';

import { CategoryFactory } from '@/database/factories/category.factory';
import { ProductFactory } from '@/database/factories/product.factory';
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
import { CoinService } from '@/modules/coins/coin.service';
import { CoinAccount } from '@/modules/coins/entities';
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
import { Shop } from '@/modules/shop/entities';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';
import { WALLET_TRANSACTION_TYPE } from '@/modules/wallet/constants/wallet.constant';
import { WalletAccount, WalletTransaction } from '@/modules/wallet/entities';
import { WalletService } from '@/modules/wallet/wallet.service';

import { createTestDatabase } from '../support/database';
import type { TestDatabase } from '../support/database';
import { createShopWithLogo } from '../support/shop-fixture';

describe('PayOS checkout settlement (PostgreSQL)', () => {
  let database: TestDatabase;
  let service: PaymentService;
  const client = {
    createPaymentLink: jest.fn(),
    getPaymentLink: jest.fn(),
    verifyWebhook: jest.fn(),
  };
  const carrier = { quote: jest.fn() };
  beforeAll(async () => {
    database = await createTestDatabase();
    service = new PaymentService(
      database.dataSource,
      new PaymentGatewayService(client as unknown as IPaymentGatewayProvider),
      new PaymentPricing(
        new ShippingQuoteService(
          database.dataSource.getRepository(Checkout),
          carrier as unknown as ShippingService,
        ),
      ),
      new OutboxService(),
      new CoinService(database.dataSource),
      new WalletService(database.dataSource),
    );
  });
  afterAll(async () => {
    await database?.destroy();
  });

  async function fixture() {
    const db = database.dataSource;

    const buyer = await db.getRepository(User).save(
      new UserFactory().build({
        role: UserRole.USER,
        password: 'unused',
      }),
    );
    const category = await db
      .getRepository(Category)
      .save(new CategoryFactory().build());
    const shop = await createShopWithLogo(db, new ShopFactory().build());
    const product = await db.getRepository(Product).save(
      new ProductFactory().build({
        categoryId: category.id,
        shopId: shop.id,
        status: ProductStatus.ACTIVE,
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
    const checkout = await db.getRepository(Checkout).save({
      buyerId: buyer.id,
      requestId: randomUUID(),
      addressId: randomUUID(),
      requestedProductIds: [product.id],
      address,
      status: 'HELD',
      expiresAt: new Date(Date.now() + 600000),
      holdSeconds: 600,
      removedItems: [],
    });
    await db.getRepository(Product).update(product.id, {
      status: ProductStatus.HELD,
      reservationId: checkout.id,
      heldUntil: checkout.expiresAt,
    });
    await db.getRepository(PickupLocation).save({
      ghnShopId: Math.floor(Math.random() * 900000) + 100000,
      ghnSyncStatus: 'CONNECTED',
      shopId: shop.id,
      contactName: 'Shop owner',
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
    await db.getRepository(CheckoutOrder).save({
      checkoutId: checkout.id,
      shopId: shop.id,
      subtotal: 200000,
      shippingFee: 30000,
      address,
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
    carrier.quote.mockReset();
    carrier.quote.mockResolvedValue({ fee: 30000, estimatedDeliveryAt: null });
    client.createPaymentLink.mockImplementation(
      async (input: { orderCode: number; amount: number }) => ({
        orderCode: input.orderCode,
        paymentLinkId: 'plink-1',
        status: 'PENDING',
        checkoutUrl: 'https://pay.payos.vn/web/plink-1',
        qrCode: 'qr',
      }),
    );
    client.verifyWebhook.mockImplementation(async (value) => value);
    return { db, buyer, product, checkout, shop };
  }

  it('charges only server total and concurrent duplicate webhooks create one order and consume stock once', async () => {
    const { db, buyer, product, checkout } = await fixture();
    const requestId = randomUUID();
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: requestId,
    });
    expect(payment.amount).toBe(230000);
    expect(
      (await service.create(buyer.id, checkout.id, { requestId: requestId }))
        .id,
    ).toBe(payment.id);
    const saved = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: payment.id });
    const notification = {
      orderCode: Number(saved.providerOrderCode),
      amount: 230000,
      code: '00',
      desc: 'success',
      reference: 'FT123456',
      paymentLinkId: 'plink-1',
      description: `RW ${payment.id.slice(0, 8)}`,
      isTestPing: false,
    };
    await Promise.all([
      service.webhook(notification),
      service.webhook(notification),
    ]);
    expect(
      await db.getRepository(Order).countBy({ paymentId: payment.id }),
    ).toBe(1);
    expect(
      (await db.getRepository(Product).findOneByOrFail({ id: product.id }))
        .status,
    ).toBe(ProductStatus.SOLD);
    expect(
      (await db.getRepository(Checkout).findOneByOrFail({ id: checkout.id }))
        .status,
    ).toBe('COMPLETED');
    const savedOrder = await db
      .getRepository(Order)
      .findOneByOrFail({ paymentId: payment.id });
    expect(
      (await db.getRepository(Product).findOneByOrFail({ id: product.id }))
        .soldOrderId,
    ).toBe(savedOrder.id);
    expect(
      (
        await db.getRepository(Order).findOneByOrFail({ paymentId: payment.id })
      ).sellerConfirmBy.getTime(),
    ).toBeGreaterThan(Date.now() + 86300000);
  });

  it('refunds net PayOS cash and restores spent coins once', async () => {
    const { db, buyer, checkout } = await fixture();
    const coins = new CoinService(db);
    await db.transaction(async (manager) => {
      const now = new Date();
      await coins.grantPurchaseReward(
        manager,
        buyer.id,
        randomUUID(),
        5000,
        now,
      );
      await coins.reserveCheckoutCoins(
        manager,
        { ...checkout, subtotal: 200000 },
        5000,
        now,
      );
      await manager.update(Checkout, checkout.id, { coinDiscount: 5000 });
    });
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    expect(payment.amount).toBe(225000);
    const attempt = await db.getRepository(PaymentAttempt).findOneByOrFail({
      id: payment.id,
    });
    await service.webhook({
      orderCode: Number(attempt.providerOrderCode),
      amount: 225000,
      code: '00',
      desc: 'success',
      reference: 'PAYOS-COIN-REFUND',
      paymentLinkId: 'plink-1',
      description: `RW ${payment.id.slice(0, 8)}`,
      isTestPing: false,
    });
    const order = await db.getRepository(Order).findOneByOrFail({
      paymentId: payment.id,
    });
    const orders = new OrderService(
      db,
      new WalletService(db),
      new OutboxService(),
      coins,
    );
    await Promise.all([
      orders.cancelBuyerOrder(buyer.id, order.id, 'PAYOS'),
      orders.cancelBuyerOrder(buyer.id, order.id, 'PAYOS'),
    ]);
    expect(
      await db.getRepository(Order).findOneByOrFail({ id: order.id }),
    ).toMatchObject({ status: 'cancelled' });
    expect(
      await db.getRepository(WalletTransaction).findBy({
        orderId: order.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toEqual([
      expect.objectContaining({
        amount: 225000,
        coinAmount: 5000,
      }),
    ]);
    expect(
      await db.getRepository(WalletAccount).findOneBy({ userId: buyer.id }),
    ).toMatchObject({ balance: 225000 });
    expect(
      await db.getRepository(CoinAccount).findOneBy({ userId: buyer.id }),
    ).toMatchObject({ balance: 5000, heldBalance: 0 });
  });

  it('resumes the current checkout and keeps stock held until PayOS cancellation is verified', async () => {
    const { db, buyer, checkout, product } = await fixture();
    const checkouts = new CheckoutService(
      db.getRepository(Checkout),
      {} as CartService,
      new CoinService(db),
    );
    const original = {
      requestId: checkout.requestId,
      addressId: checkout.addressId,
      productIds: [product.id],
    };
    await expect(checkouts.create(buyer.id, original)).resolves.toMatchObject({
      id: checkout.id,
    });
    await expect(
      checkouts.create(buyer.id, { ...original, requestId: randomUUID() }),
    ).rejects.toMatchObject({
      response: { code: 'ACTIVE_CHECKOUT_EXISTS', checkoutId: checkout.id },
    });
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    await expect(checkouts.cancel(buyer.id, checkout.id)).rejects.toThrow(
      'Cancel or resolve the current payment',
    );
    const attempt = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: payment.id });
    await service.applyResult(payment.id, {
      orderCode: Number(attempt.providerOrderCode),
      status: 'CANCELLED',
      amount: 230000,
      amountPaid: 0,
      providerTransId: null,
    });
    await expect(
      checkouts.cancel(buyer.id, checkout.id),
    ).resolves.toMatchObject({ status: 'CANCELLED' });
    expect(
      await db.getRepository(Product).findOneByOrFail({ id: product.id }),
    ).toMatchObject({ status: ProductStatus.ACTIVE });
  });

  it('refunds a PayOS capture once if other payment methods fill the shared order limit', async () => {
    const { db, buyer, checkout, product } = await fixture();
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    const snapshot = await db
      .getRepository(CheckoutOrder)
      .findOneByOrFail({ checkoutId: checkout.id });
    const repository = db.getRepository(Order);
    await repository.save(
      Array.from({ length: 5 }, (_, index) =>
        repository.create({
          buyerId: buyer.id,
          shopId: snapshot.shopId,
          shopName: 'Secondhand shop',
          checkoutOrderId: randomUUID(),
          paymentMethod: index % 2 ? 'COD' : 'WALLET',
          status: 'pending',
          address: snapshot.address,
          items: snapshot.items,
          subtotal: 200000,
          shippingFee: 30000,
          total: 230000,
          sellerConfirmBy: checkout.expiresAt!,
        }),
      ),
    );
    await expect(
      service.create(buyer.id, checkout.id, { requestId: randomUUID() }),
    ).rejects.toThrow('Resolve the previous payment');
    const attempt = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: payment.id });
    const capture = {
      orderCode: Number(attempt.providerOrderCode),
      status: 'PAID' as const,
      amount: 230000,
      amountPaid: 230000,
      providerTransId: 'PAYOS-LIMIT-REFUND',
    };
    await Promise.all([
      service.applyResult(payment.id, capture),
      service.applyResult(payment.id, capture),
    ]);
    expect(await repository.countBy({ paymentId: payment.id })).toBe(0);
    expect(
      await db.getRepository(WalletTransaction).findBy({
        paymentId: payment.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toEqual([expect.objectContaining({ amount: 230000 })]);
    expect(
      await db.getRepository(Product).findOneByOrFail({ id: product.id }),
    ).toMatchObject({ status: ProductStatus.HELD, soldOrderId: null });
  });

  it('late success creates a refund obligation and never revives checkout or consumes released stock', async () => {
    const { db, buyer, product, checkout } = await fixture();
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    await db
      .getRepository(Checkout)
      .update(checkout.id, { status: 'CANCELLED' });
    await db.getRepository(Product).update(product.id, {
      status: ProductStatus.ACTIVE,
      reservationId: null,
      heldUntil: null,
    });
    const savedAttempt = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: payment.id });
    await service.applyResult(payment.id, {
      orderCode: Number(savedAttempt.providerOrderCode),
      status: 'PAID',
      amount: 230000,
      amountPaid: 222222,
      providerTransId: 'FT222222',
    });
    expect(
      await db.getRepository(Order).countBy({ paymentId: payment.id }),
    ).toBe(0);
    expect(
      await db.getRepository(WalletTransaction).countBy({
        paymentId: payment.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toBe(1);
    expect(
      (await db.getRepository(Product).findOneByOrFail({ id: product.id }))
        .status,
    ).toBe(ProductStatus.ACTIVE);
  });

  it('lists actual credits and uncredited captures requiring review in separate refund filters', async () => {
    const { db, buyer, checkout } = await fixture();
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    await db
      .getRepository(PaymentAttempt)
      .update(payment.id, { state: 'REFUND_REQUIRED' });
    const review = await service.listRefunds('REVIEW_REQUIRED');
    expect(review.refunds).toContainEqual(
      expect.objectContaining({
        paymentId: payment.id,
        amount: null,
        state: 'REVIEW_REQUIRED',
      }),
    );
    expect((await service.listRefunds('COMPLETED')).refunds).not.toContainEqual(
      expect.objectContaining({ paymentId: payment.id }),
    );

    await db.transaction((manager) =>
      new WalletService(db).creditLatePaymentRefund(manager, {
        userId: buyer.id,
        paymentId: payment.id,
        amount: 225000,
      }),
    );
    expect((await service.listRefunds('COMPLETED')).refunds).toContainEqual(
      expect.objectContaining({
        paymentId: payment.id,
        amount: 225000,
        state: 'COMPLETED',
      }),
    );
    expect(
      (await service.listRefunds('REVIEW_REQUIRED')).refunds,
    ).not.toContainEqual(expect.objectContaining({ paymentId: payment.id }));
  });

  it('wrong amount queues actual captured amount for refund, unknown blocks retries and strangers cannot access', async () => {
    const { db, buyer, checkout } = await fixture();
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    await expect(
      service.create(buyer.id, checkout.id, { requestId: randomUUID() }),
    ).rejects.toThrow('Resolve the previous payment');
    await expect(
      service.findMine(randomUUID(), payment.id),
    ).rejects.toBeInstanceOf(EntityNotFoundError);
    const savedAttempt = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: payment.id });
    await service.applyResult(payment.id, {
      orderCode: Number(savedAttempt.providerOrderCode),
      status: 'PAID',
      amount: 230000,
      amountPaid: 220000,
      providerTransId: 'FT333333',
    });
    expect(
      (
        await db.getRepository(WalletTransaction).findOneByOrFail({
          paymentId: payment.id,
          type: WALLET_TRANSACTION_TYPE.CREDIT,
        })
      ).amount,
    ).toBe(220000);
    expect(
      (
        await db
          .getRepository(PaymentAttempt)
          .findOneByOrFail({ id: payment.id })
      ).state,
    ).toBe('REFUNDED');
    expect(
      await db.getRepository(Order).countBy({ paymentId: payment.id }),
    ).toBe(0);
  });

  it('uses freshly quoted fees and the current shop name, then replays without requiring GHN again', async () => {
    const { db, buyer, checkout, shop } = await fixture();
    await db.getRepository(Shop).update(shop.id, { name: 'Renamed Shop' });
    carrier.quote.mockResolvedValue({ fee: 35000, estimatedDeliveryAt: null });
    const requestId = randomUUID();
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: requestId,
    });
    expect(payment.amount).toBe(235000);
    const saved = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: payment.id });
    expect(saved.orders[0].shopName).toBe('Renamed Shop');
    carrier.quote.mockRejectedValue(new Error('CARRIER_UNAVAILABLE'));
    expect(
      (await service.create(buyer.id, checkout.id, { requestId: requestId }))
        .id,
    ).toBe(payment.id);
  });

  it('does not create a payment when fresh shipping cannot be fully quoted', async () => {
    const { db, buyer, checkout } = await fixture();
    carrier.quote.mockRejectedValue(new Error('CARRIER_UNAVAILABLE'));
    await expect(
      service.create(buyer.id, checkout.id, { requestId: randomUUID() }),
    ).rejects.toThrow('Refresh the shipping quote');
    expect(
      await db
        .getRepository(PaymentAttempt)
        .countBy({ checkoutId: checkout.id }),
    ).toBe(0);
  });

  it('allows checkout cancellation during carrier HTTP and never charges the cancelled checkout', async () => {
    const { db, buyer, checkout } = await fixture();
    carrier.quote.mockImplementation(async () => {
      // Updating the checkout row here would deadlock if GHN HTTP
      // were running inside the payment transaction while Checkout is locked.
      await db.transaction(async (manager) => {
        await manager.update(Checkout, checkout.id, { status: 'CANCELLED' });
      });
      return { fee: 30000, estimatedDeliveryAt: null };
    });
    await expect(
      service.create(buyer.id, checkout.id, { requestId: randomUUID() }),
    ).rejects.toThrow('An active checkout is required');
    expect(
      await db
        .getRepository(PaymentAttempt)
        .countBy({ checkoutId: checkout.id }),
    ).toBe(0);
  });

  it('never recreates an expired Shop order or refunds PayOS again when its successful capture is replayed', async () => {
    const { db, buyer, checkout, product } = await fixture();
    const payment = await service.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    const savedAttempt = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: payment.id });
    const capture = {
      orderCode: Number(savedAttempt.providerOrderCode),
      status: 'PAID' as const,
      amount: 230000,
      amountPaid: 230000,
      providerTransId: 'FT777777',
    };
    await service.applyResult(payment.id, capture);
    const order = await db
      .getRepository(Order)
      .findOneByOrFail({ paymentId: payment.id });
    await db
      .getRepository(Order)
      .update(order.id, { sellerConfirmBy: new Date(Date.now() - 1) });
    const orders = new OrderService(
      db,
      new WalletService(db),
      new OutboxService(),
      new CoinService(db),
    );
    await orders.expireDue();
    await service.applyResult(payment.id, capture);
    expect(
      await db.getRepository(Order).countBy({ paymentId: payment.id }),
    ).toBe(1);
    expect(
      (await db.getRepository(Order).findOneByOrFail({ id: order.id })).status,
    ).toBe('cancelled');
    expect(
      await db.getRepository(WalletTransaction).countBy({
        paymentId: payment.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toBe(0);
    expect(
      (await db.getRepository(Product).findOneByOrFail({ id: product.id }))
        .status,
    ).toBe(ProductStatus.ACTIVE);
    expect((await new WalletService(db).mine(buyer.id, {})).balance).toBe(
      230000,
    );
  });
});
