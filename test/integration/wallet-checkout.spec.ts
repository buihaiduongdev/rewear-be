import { randomUUID } from 'node:crypto';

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
import { SHOP_LEDGER_TYPE } from '@/modules/cod/constants/cod-reconciliation.constant';
import { CoinService } from '@/modules/coins/coin.service';
import { COIN_TRANSACTION_TYPE } from '@/modules/coins/constants/coin.constant';
import { CoinAccount, CoinTransaction } from '@/modules/coins/entities';
import { refundFunding } from '@/modules/dispute/dispute-refund.service';
import { OutboxService } from '@/modules/event/outbox.service';
import { ProductModeration } from '@/modules/moderation/entities';
import { ORDER_STATUS } from '@/modules/order/constants/order.constant';
import { Order, OrderEvent } from '@/modules/order/entities';
import { OrderFundingService } from '@/modules/order/order-funding.service';
import { getOrderPlacementRestriction } from '@/modules/order/order-placement-limits';
import { OrderService } from '@/modules/order/order.service';
import { PaymentAttempt } from '@/modules/payment/entities';
import { PaymentPricing } from '@/modules/payment/payment.pricing';
import { PaymentService } from '@/modules/payment/payment.service';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { ShipmentService } from '@/modules/shipment/shipment.service';
import { ShopLedgerEntry } from '@/modules/shop-finance/entities/shop-ledger.entity';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';
import { WALLET_TRANSACTION_TYPE } from '@/modules/wallet/constants/wallet.constant';
import { WalletAccount, WalletTransaction } from '@/modules/wallet/entities';
import { WalletCheckoutService } from '@/modules/wallet/wallet-checkout.service';
import { WalletService } from '@/modules/wallet/wallet.service';

import { createTestDatabase } from '../support/database';
import type { TestDatabase } from '../support/database';
import { createShopWithLogo } from '../support/shop-fixture';

describe('Wallet full checkout (PostgreSQL)', () => {
  let database: TestDatabase;
  let wallet: WalletCheckoutService;
  const carrier = { quote: jest.fn() };
  const client = { createPaymentLink: jest.fn(), verifyWebhook: jest.fn() };
  beforeAll(async () => {
    database = await createTestDatabase();
    wallet = new WalletCheckoutService(
      database.dataSource,
      new PaymentPricing(
        new ShippingQuoteService(
          database.dataSource.getRepository(Checkout),
          carrier as unknown as ShippingService,
        ),
      ),
      new OutboxService(),
      new CoinService(database.dataSource),
    );
  });
  afterAll(async () => database?.destroy());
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

  async function fund(buyerId: string) {
    const db = database.dataSource;
    const source = await fixture();
    const snapshot = await db
      .getRepository(CheckoutOrder)
      .findOneByOrFail({ checkoutId: source.checkout.id });
    const order = await db.getRepository(Order).save({
      shopId: snapshot.shopId,
      subtotal: snapshot.subtotal,
      address: snapshot.address,
      items: snapshot.items,

      checkoutOrderId: snapshot.id,
      shippingFee: snapshot.shippingFee!,
      checkoutId: source.checkout.id,
      buyerId,
      shopName: 'Funding source',
      paymentMethod: 'PAYOS',
      paymentId: null,
      total: 230000,
      status: 'cancelled',
      sellerConfirmBy: new Date(),
    });
    await db.getRepository(WalletAccount).save({
      userId: buyerId,
      balance: 230000,
    });
    await db.getRepository(WalletTransaction).save({
      type: WALLET_TRANSACTION_TYPE.CREDIT,
      userId: buyerId,
      orderId: order.id,
      amount: 230000,
    });
  }
  async function coinSelection(buyerId: string, checkoutId: string) {
    const db = database.dataSource;
    await db
      .getRepository(CoinAccount)
      .upsert({ userId: buyerId, balance: 20000 }, ['userId']);
    const checkoutService = new CheckoutService(
      db.getRepository(Checkout),
      {} as CartService,
      new CoinService(db),
    );
    await checkoutService.selectCoins(buyerId, checkoutId, {
      requestId: randomUUID(),
      amount: 20000,
    });
    return db.getRepository(CoinAccount).findOneByOrFail({ userId: buyerId });
  }

  it('captures wallet remainder and burns held coins during the live checkout', async () => {
    const { db, buyer, checkout } = await fixture();
    await fund(buyer.id);
    await coinSelection(buyer.id, checkout.id);
    const payment = await wallet.pay(buyer.id, checkout.id, {
      expectedTotal: 210000,
    });
    expect(payment.amount).toBe(210000);
    const order = await db
      .getRepository(Order)
      .findOneByOrFail({ checkoutId: checkout.id });
    expect(order).toMatchObject({
      subtotal: 200000,
      shippingFee: 30000,
      total: 210000,
      coinDiscount: 20000,
    });
    expect(
      await db.getRepository(CoinTransaction).findOneByOrFail({
        orderId: order.id,
        type: COIN_TRANSACTION_TYPE.DEBIT,
      }),
    ).toMatchObject({ amount: 20000 });
    expect(
      await db.getRepository(CoinAccount).findOneByOrFail({ userId: buyer.id }),
    ).toMatchObject({ balance: 0 });
  });

  it('charges PayOS only the remainder and freezes coins while provider outcome is unresolved', async () => {
    const { db, buyer, checkout } = await fixture();
    await coinSelection(buyer.id, checkout.id);
    const pricing = new PaymentPricing(
      new ShippingQuoteService(
        db.getRepository(Checkout),
        carrier as unknown as ShippingService,
      ),
    );
    const payos = new PaymentService(
      db,
      new PaymentGatewayService(client as unknown as IPaymentGatewayProvider),
      pricing,
      new OutboxService(),
      new CoinService(database.dataSource),
      new WalletService(db),
    );
    const attempt = await payos.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    expect(attempt.amount).toBe(210000);
    await expect(
      new CheckoutService(
        db.getRepository(Checkout),
        {} as CartService,
        new CoinService(db),
      ).selectCoins(buyer.id, checkout.id, {
        requestId: randomUUID(),
        amount: 0,
      }),
    ).rejects.toThrow('Resolve payment');
    const savedAttempt = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: attempt.id });
    await payos.applyResult(attempt.id, {
      orderCode: Number(savedAttempt.providerOrderCode),
      status: 'PAID',
      amount: 210000,
      amountPaid: 210000,
      providerTransId: 'FT123456789',
    });
    const order = await db
      .getRepository(Order)
      .findOneByOrFail({ checkoutId: checkout.id });
    expect(order).toMatchObject({
      total: 210000,
      subtotal: 200000,
      coinDiscount: 20000,
    });
    expect(
      await db.getRepository(CoinTransaction).findOneByOrFail({
        orderId: order.id,
        type: COIN_TRANSACTION_TYPE.DEBIT,
      }),
    ).toMatchObject({ amount: 20000 });
  });

  it('lets the buyer cancel a pending wallet order and restores cash, coins and stock once', async () => {
    const { db, buyer, checkout, product } = await fixture();
    await fund(buyer.id);
    await coinSelection(buyer.id, checkout.id);
    await wallet.pay(buyer.id, checkout.id, {
      expectedTotal: 210000,
    });
    const order = await db
      .getRepository(Order)
      .findOneByOrFail({ checkoutId: checkout.id });
    const orders = new OrderService(
      db,
      new WalletService(db),
      new OutboxService(),
      new CoinService(db),
    );
    await expect(
      orders.cancelBuyerOrder(randomUUID(), order.id, 'WALLET'),
    ).rejects.toMatchObject({ name: 'EntityNotFoundError' });
    await Promise.all([
      orders.cancelBuyerOrder(buyer.id, order.id, 'WALLET'),
      orders.cancelBuyerOrder(buyer.id, order.id, 'WALLET'),
    ]);
    expect(await orders.buyerDetail(buyer.id, order.id)).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'BUYER_CANCELLED',
    });
    expect(
      await db.getRepository(Product).findOneByOrFail({ id: product.id }),
    ).toMatchObject({ status: ProductStatus.ACTIVE });
    expect(
      await db.getRepository(WalletTransaction).findBy({
        orderId: order.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toEqual([expect.objectContaining({ amount: 210000 })]);
    expect(
      await db
        .getRepository(WalletAccount)
        .findOneByOrFail({ userId: buyer.id }),
    ).toMatchObject({ balance: 230000 });
    expect(
      await db.getRepository(CoinAccount).findOneByOrFail({ userId: buyer.id }),
    ).toMatchObject({ balance: 20000 });
  });

  it('refunds a booked wallet order only after GHN confirms the cancellation', async () => {
    const { db, buyer, checkout } = await fixture();
    await fund(buyer.id);
    await wallet.pay(buyer.id, checkout.id, { expectedTotal: 230000 });
    const order = await db
      .getRepository(Order)
      .findOneByOrFail({ checkoutId: checkout.id });
    await db.getRepository(Order).update(order.id, { status: 'preparing' });
    const waybill = await db.getRepository(Shipment).save({
      orderId: order.id,
      orderCode: 'GHNWALLET',
      state: 'BOOKED',
      payload: {},
      input: { carrierShopId: 123456 } as Shipment['input'],
      quotedParcel: {} as Shipment['quotedParcel'],
      codAmount: 0,
    });
    let status = 'ready_to_pick';
    const carrierClient = {
      query: jest.fn(async () => ({
        orderCode: waybill.orderCode,
        clientCode: waybill.id,
        shopId: 123456,
        status,
        updatedAt: new Date().toISOString(),
        codAmount: 0,
        paymentType: 1,
        codCollected: false,
        codTransferred: false,
      })),
      cancel: jest.fn(async () => true),
    };
    const outbox = new OutboxService();
    const orders = new OrderService(
      db,
      new WalletService(db),
      outbox,
      new CoinService(db),
    );
    const shipments = new ShipmentService(
      db,
      orders,
      carrierClient as unknown as ShippingService,
      outbox,
    );
    await orders.cancelBuyerOrder(buyer.id, order.id, 'WALLET');
    expect(
      await shipments.webhook({ OrderCode: 'GHNWALLET', Status: 'cancel' }),
    ).toEqual({ synced: false });
    expect(carrierClient.cancel).toHaveBeenCalledWith('GHNWALLET', 123456);
    expect(
      await db.getRepository(WalletTransaction).countBy({
        orderId: order.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toBe(0);
    status = 'cancel';
    await db
      .getRepository(Shipment)
      .update(waybill.id, { nextQueryAt: new Date(0) });
    await shipments.reconcile(waybill.id);
    expect(
      await db.getRepository(Order).findOneByOrFail({ id: order.id }),
    ).toMatchObject({ status: 'cancelled' });
    expect(
      await db.getRepository(WalletTransaction).countBy({
        orderId: order.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toBe(1);
  });

  it('blocks wallet checkout if the buyer already has five active orders across payment methods', async () => {
    const { db, buyer, checkout, shop } = await fixture();
    await fund(buyer.id);
    const snapshot = await db
      .getRepository(CheckoutOrder)
      .findOneByOrFail({ checkoutId: checkout.id });
    const repository = db.getRepository(Order);
    await repository.save(
      Array.from({ length: 5 }, (_, index) =>
        repository.create({
          buyerId: buyer.id,
          shopId: shop.id,
          shopName: shop.name,
          checkoutOrderId: randomUUID(),
          paymentMethod: index % 2 ? 'WALLET' : 'COD',
          status: 'pending',
          address: snapshot.address,
          items: snapshot.items,
          subtotal: 200000,
          shippingFee: 30000,
          total: 230000,
          sellerConfirmBy: new Date(Date.now() + 60000),
        }),
      ),
    );
    await expect(
      wallet.pay(buyer.id, checkout.id, { expectedTotal: 230000 }),
    ).rejects.toThrow('Active order limit reached');
    expect(
      await db.getRepository(WalletTransaction).countBy({
        checkoutId: checkout.id,
        type: WALLET_TRANSACTION_TYPE.DEBIT,
      }),
    ).toBe(0);
    expect(
      await db
        .getRepository(WalletAccount)
        .findOneByOrFail({ userId: buyer.id }),
    ).toMatchObject({ balance: 230000 });
  });

  it('counts buyer cancellations once per checkout across payment methods and limits prepaid orders together', async () => {
    const { db, buyer, checkout, shop } = await fixture();
    await fund(buyer.id);
    const snapshot = await db
      .getRepository(CheckoutOrder)
      .findOneByOrFail({ checkoutId: checkout.id });
    const repository = db.getRepository(Order);
    const now = new Date();
    const order = {
      buyerId: buyer.id,
      shopId: shop.id,
      shopName: shop.name,
      status: 'cancelled',
      address: snapshot.address,
      items: snapshot.items,
      subtotal: 200000,
      shippingFee: 30000,
      total: 230000,
      sellerConfirmBy: now,
    } as const;
    const sharedCheckout = randomUUID();
    const methods = ['COD', 'COD', 'WALLET', 'PAYOS', 'WALLET'] as const;
    const seededOrders = await repository.save(
      methods.map((paymentMethod, index) =>
        repository.create({
          ...order,
          paymentMethod,
          checkoutOrderId: randomUUID(),
          checkoutId: index < 2 ? sharedCheckout : randomUUID(),
        }),
      ),
    );
    const rejectedOrder = await repository.save(
      repository.create({
        ...order,
        checkoutOrderId: randomUUID(),
        paymentMethod: 'PAYOS',
      }),
    );
    await db.getRepository(OrderEvent).save([
      ...seededOrders.map((row) => ({
        orderId: row.id,
        action: 'BUYER_CANCELLED' as const,
        actorId: buyer.id,
        reason: null,
        createdAt: now,
      })),
      {
        orderId: rejectedOrder.id,
        action: 'REJECTED' as const,
        actorId: null,
        reason: null,
        createdAt: now,
      },
    ]);
    expect(
      await getOrderPlacementRestriction(db.manager, buyer.id, 'COD', 1, now),
    ).toBeNull();
    const approvedCancelOrder = await repository.save(
      repository.create({
        ...order,
        checkoutOrderId: randomUUID(),
        paymentMethod: 'PAYOS',
      }),
    );
    await db.getRepository(OrderEvent).save({
      orderId: approvedCancelOrder.id,
      action: 'CANCEL_APPROVED',
      actorId: buyer.id,
      reason: null,
      createdAt: now,
    });
    expect(
      await getOrderPlacementRestriction(db.manager, buyer.id, 'COD', 1, now),
    ).toMatch(/COD is temporarily restricted/);
    expect(
      await getOrderPlacementRestriction(db.manager, buyer.id, 'PAYOS', 2, now),
    ).toMatch(/Only one active prepaid order/);
    await wallet.pay(buyer.id, checkout.id, { expectedTotal: 230000 });
    expect(
      await getOrderPlacementRestriction(db.manager, buyer.id, 'PAYOS', 1, now),
    ).toMatch(/Only one active prepaid order/);
    const afterWindow = new Date(now.getTime() + 48 * 60 * 60 * 1000 + 1);
    expect(
      await getOrderPlacementRestriction(
        db.manager,
        buyer.id,
        'COD',
        1,
        afterWindow,
      ),
    ).toBeNull();
  });

  it.each(['cancel', 'expire'] as const)(
    'releases held coins on checkout %s back to buyer balance',
    async (action) => {
      const { db, buyer, checkout } = await fixture();
      await coinSelection(buyer.id, checkout.id);
      const expiry = new Date(Date.now() - 1000);
      const service = new CheckoutService(
        db.getRepository(Checkout),
        {} as CartService,
        new CoinService(db),
      );
      if (action === 'cancel') await service.cancel(buyer.id, checkout.id);
      else {
        await db
          .getRepository(Checkout)
          .update(checkout.id, { expiresAt: expiry });
        await service.expire();
      }
      expect(
        await db
          .getRepository(CoinAccount)
          .findOneByOrFail({ userId: buyer.id }),
      ).toMatchObject({ balance: 20000 });
    },
  );

  it('allocates multi-Shop checkout discount over gross items with exact total', async () => {
    const first = await fixture();
    const second = await fixture();
    await first.db.getRepository(Checkout).update(first.checkout.id, {
      requestedProductIds: [first.product.id, second.product.id],
    });
    await first.db.getRepository(Checkout).update(first.checkout.id, {
      requestedProductIds: [first.product.id, second.product.id],
    });
    await first.db
      .getRepository(CheckoutOrder)
      .update(
        { checkoutId: second.checkout.id },
        { checkoutId: first.checkout.id },
      );
    await first.db.getRepository(Product).update(second.product.id, {
      reservationId: first.checkout.id,
      heldUntil: first.checkout.expiresAt,
    });
    await first.db
      .getRepository(Checkout)
      .update(second.checkout.id, { status: 'CANCELLED' });
    await first.db.getRepository(CoinAccount).save({
      userId: first.buyer.id,
      balance: 40000,
    });
    await new CheckoutService(
      first.db.getRepository(Checkout),
      {} as CartService,
      new CoinService(first.db),
    ).selectCoins(first.buyer.id, first.checkout.id, {
      requestId: randomUUID(),
      amount: 40000,
    });
    const pricing = new PaymentPricing(
      new ShippingQuoteService(
        first.db.getRepository(Checkout),
        carrier as unknown as ShippingService,
      ),
    );
    const payos = new PaymentService(
      first.db,
      new PaymentGatewayService(client as unknown as IPaymentGatewayProvider),
      pricing,
      new OutboxService(),
      new CoinService(database.dataSource),
      new WalletService(first.db),
    );
    const attempt = await payos.create(first.buyer.id, first.checkout.id, {
      requestId: randomUUID(),
    });
    expect(attempt.amount).toBe(420000);
    const saved = await first.db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: attempt.id });
    expect(saved.orders).toHaveLength(2);
    expect(saved.orders.map((row) => row.coinDiscount)).toEqual([20000, 20000]);
    expect(
      saved.orders
        .flatMap((row) => row.items)
        .reduce((sum, row) => sum + (row.coinDiscount ?? 0), 0),
    ).toBe(40000);
    expect(saved.orders.map((row) => row.subtotal)).toEqual([200000, 200000]);
  });

  it('requires conscious coin reduction when the selected discount puts PayOS below its minimum', async () => {
    const f = await fixture();
    const snapshot = await f.db
      .getRepository(CheckoutOrder)
      .findOneByOrFail({ checkoutId: f.checkout.id });
    await f.db.getRepository(CheckoutOrder).update(snapshot.id, {
      subtotal: 2000,
      shippingFee: 0,
      items: snapshot.items.map((item) => ({ ...item, price: 2000 })),
    });
    carrier.quote.mockResolvedValue({ fee: 0, estimatedDeliveryAt: null });
    await f.db.getRepository(CoinAccount).save({
      userId: f.buyer.id,
      balance: 100,
    });
    const service = new CheckoutService(
      f.db.getRepository(Checkout),
      {} as CartService,
      new CoinService(f.db),
    );
    await service.selectCoins(f.buyer.id, f.checkout.id, {
      requestId: randomUUID(),
      amount: 100,
    });
    const pricing = new PaymentPricing(
      new ShippingQuoteService(
        f.db.getRepository(Checkout),
        carrier as unknown as ShippingService,
      ),
    );
    const payos = new PaymentService(
      f.db,
      new PaymentGatewayService(client as unknown as IPaymentGatewayProvider),
      pricing,
      new OutboxService(),
      new CoinService(database.dataSource),
      new WalletService(f.db),
    );
    await expect(
      payos.create(f.buyer.id, f.checkout.id, { requestId: randomUUID() }),
    ).rejects.toThrow('outside PayOS limits');
    expect(
      await f.db.getRepository(Checkout).findOneByOrFail({ id: f.checkout.id }),
    ).toMatchObject({ coinDiscount: 100 });
    expect(
      await f.db
        .getRepository(PaymentAttempt)
        .countBy({ checkoutId: f.checkout.id }),
    ).toBe(0);
    await service.selectCoins(f.buyer.id, f.checkout.id, {
      requestId: randomUUID(),
      amount: 0,
    });
    expect(
      (
        await payos.create(f.buyer.id, f.checkout.id, {
          requestId: randomUUID(),
        })
      ).amount,
    ).toBe(2000);
  });

  it('retains an explicit coin selection when PayOS remainder falls below its minimum', async () => {
    const { db, buyer, checkout } = await fixture();
    const snapshot = await db
      .getRepository(CheckoutOrder)
      .findOneByOrFail({ checkoutId: checkout.id });
    snapshot.subtotal = 2000;
    snapshot.items[0].price = 2000;
    await db.getRepository(CheckoutOrder).save(snapshot);
    carrier.quote.mockResolvedValue({ fee: 0, estimatedDeliveryAt: null });
    await db.getRepository(CoinAccount).save({
      userId: buyer.id,
      balance: 100,
    });
    const selection = new CheckoutService(
      db.getRepository(Checkout),
      {} as CartService,
      new CoinService(db),
    );
    await selection.selectCoins(buyer.id, checkout.id, {
      requestId: randomUUID(),
      amount: 100,
    });
    const pricing = new PaymentPricing(
      new ShippingQuoteService(
        db.getRepository(Checkout),
        carrier as unknown as ShippingService,
      ),
    );
    await expect(
      new PaymentService(
        db,
        new PaymentGatewayService(client as unknown as IPaymentGatewayProvider),
        pricing,
        new OutboxService(),
        new CoinService(db),
        new WalletService(db),
      ).create(buyer.id, checkout.id, { requestId: randomUUID() }),
    ).rejects.toThrow('outside PayOS limits');
    expect(
      await db.getRepository(Checkout).findOneByOrFail({ id: checkout.id }),
    ).toMatchObject({ coinDiscount: 100 });
    expect(
      await db.getRepository(CoinAccount).findOneByOrFail({ userId: buyer.id }),
    ).toMatchObject({ balance: 0 });
    expect(
      await db
        .getRepository(PaymentAttempt)
        .countBy({ checkoutId: checkout.id }),
    ).toBe(0);
  });

  it('serializes competing coin selections across two live checkouts', async () => {
    const first = await fixture();
    const second = await fixture();
    await first.db
      .getRepository(Checkout)
      .update(second.checkout.id, { buyerId: first.buyer.id });
    await first.db.getRepository(CoinAccount).save({
      userId: first.buyer.id,
      balance: 20000,
    });
    const service = new CheckoutService(
      first.db.getRepository(Checkout),
      {} as CartService,
      new CoinService(first.db),
    );
    const results = await Promise.allSettled(
      [first.checkout.id, second.checkout.id].map((id) =>
        service.selectCoins(first.buyer.id, id, {
          requestId: randomUUID(),
          amount: 20000,
        }),
      ),
    );
    expect(results.filter((row) => row.status === 'fulfilled')).toHaveLength(1);
    expect(results.filter((row) => row.status === 'rejected')).toHaveLength(1);
    expect(
      await first.db
        .getRepository(CoinAccount)
        .findOneByOrFail({ userId: first.buyer.id }),
    ).toMatchObject({ balance: 0 });
  });

  it('deducts full verified balance and creates order once in one step without extending inventory TTL', async () => {
    const { db, buyer, checkout, product } = await fixture();
    await fund(buyer.id);
    const input = {
      expectedTotal: 230000,
    };
    const [first] = await Promise.all([
      wallet.pay(buyer.id, checkout.id, input),
      wallet.pay(buyer.id, checkout.id, input),
    ]);
    expect(
      await db
        .getRepository(WalletAccount)
        .findOneByOrFail({ userId: buyer.id }),
    ).toMatchObject({ balance: 0 });
    expect(
      await db.getRepository(WalletTransaction).countBy({
        checkoutId: checkout.id,
        type: WALLET_TRANSACTION_TYPE.DEBIT,
      }),
    ).toBe(1);
    const order = await db
      .getRepository(Order)
      .findOneByOrFail({ checkoutId: checkout.id });
    expect(order.paymentMethod).toBe('WALLET');
    expect(
      order.sellerConfirmBy.getTime() - first.paidAt.getTime(),
    ).toBeGreaterThan(86300000);
    expect(
      (await db.getRepository(Checkout).findOneByOrFail({ id: checkout.id }))
        .expiresAt,
    ).toEqual(checkout.expiresAt);
    expect(
      (await db.getRepository(Product).findOneByOrFail({ id: product.id }))
        .status,
    ).toBe(ProductStatus.SOLD);
  });
  it('rejects mismatched buyer-confirmed totals before debiting money', async () => {
    const { db, buyer, checkout } = await fixture();
    await fund(buyer.id);
    await expect(
      wallet.pay(buyer.id, checkout.id, {
        expectedTotal: 229999,
      }),
    ).rejects.toThrow('total');
    expect(
      (
        await db
          .getRepository(WalletAccount)
          .findOneByOrFail({ userId: buyer.id })
      ).balance,
    ).toBe(230000);
  });
  it('blocks unresolved external payment and refunds a late failed PayOS capture after wallet payment', async () => {
    const { db, buyer, checkout } = await fixture();
    await fund(buyer.id);
    const payos = new PaymentService(
      db,
      new PaymentGatewayService(client as unknown as IPaymentGatewayProvider),
      new PaymentPricing(
        new ShippingQuoteService(
          db.getRepository(Checkout),
          carrier as unknown as ShippingService,
        ),
      ),
      new OutboxService(),
      new CoinService(database.dataSource),
      new WalletService(db),
    );
    const attempt = await payos.create(buyer.id, checkout.id, {
      requestId: randomUUID(),
    });
    await expect(
      wallet.pay(buyer.id, checkout.id, {
        expectedTotal: 230000,
      }),
    ).rejects.toThrow('Resolve external');
    await db
      .getRepository(PaymentAttempt)
      .update(attempt.id, { state: 'FAILED' });
    await wallet.pay(buyer.id, checkout.id, {
      expectedTotal: 230000,
    });
    const savedAttempt = await db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id: attempt.id });
    await payos.applyResult(attempt.id, {
      orderCode: Number(savedAttempt.providerOrderCode),
      status: 'PAID',
      amount: 230000,
      amountPaid: 230000,
      providerTransId: 'FT99111',
    });
    expect(
      (
        await db
          .getRepository(PaymentAttempt)
          .findOneByOrFail({ id: attempt.id })
      ).state,
    ).toBe('REFUNDED');
    expect(
      await db.getRepository(WalletTransaction).countBy({
        paymentId: attempt.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toBe(1);
    expect(
      await db
        .getRepository(Order)
        .countBy({ checkoutId: checkout.id, paymentMethod: 'WALLET' }),
    ).toBe(1);
  });
  it('serializes wallet capacity across two simultaneous checkouts', async () => {
    const first = await fixture();
    const second = await fixture();
    await fund(first.buyer.id);
    await second.db
      .getRepository(Checkout)
      .update(second.checkout.id, { buyerId: first.buyer.id });
    const results = await Promise.allSettled(
      [first.checkout.id, second.checkout.id].map((id) =>
        wallet.pay(first.buyer.id, id, {
          expectedTotal: 230000,
        }),
      ),
    );
    expect(results.filter((row) => row.status === 'fulfilled')).toHaveLength(1);
    expect(
      await first.db
        .getRepository(WalletAccount)
        .findOneByOrFail({ userId: first.buyer.id }),
    ).toMatchObject({ balance: 0 });
  });
  it('captured wallet cancellation restores balance once', async () => {
    const { db, buyer, checkout } = await fixture();
    await fund(buyer.id);
    await wallet.pay(buyer.id, checkout.id, {
      expectedTotal: 230000,
    });
    const order = await db
      .getRepository(Order)
      .findOneByOrFail({ checkoutId: checkout.id });
    const credits = new WalletService(db);
    await db.transaction(async (manager) => {
      order.status = ORDER_STATUS.CANCELLED;
      await manager.save(order);
      await credits.creditCancellation(manager, order);
      await credits.creditCancellation(manager, order);
    });
    const account = await db
      .getRepository(WalletAccount)
      .findOneByOrFail({ userId: buyer.id });
    expect(account.balance).toBe(230000);
    expect(
      await db.getRepository(WalletTransaction).countBy({
        orderId: order.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
    ).toBe(1);
  });
  it('captured wallet proves Shop funding and dispute refund funding', async () => {
    const { db, buyer, checkout } = await fixture();
    await fund(buyer.id);
    await wallet.pay(buyer.id, checkout.id, {
      expectedTotal: 230000,
    });
    const order = await db
      .getRepository(Order)
      .findOneByOrFail({ checkoutId: checkout.id });
    order.status = ORDER_STATUS.DELIVERED;
    order.deliveryObservedAt = new Date(Date.now() + 1000);
    await db.getRepository(Order).save(order);
    const shipment = await db.getRepository(Shipment).save({
      orderId: order.id,
      state: 'BOOKED',
      orderCode: randomUUID(),
      payload: {},
      input: {} as Shipment['input'],
      quotedParcel: {} as Shipment['quotedParcel'],
      codAmount: 0,
      providerStatus: 'delivered',
    });
    await db.transaction(async (manager) => {
      const credit = await new OrderFundingService().heldCredit(
        manager,
        order,
        shipment,
      );
      expect(credit).toMatchObject({
        type: SHOP_LEDGER_TYPE.WALLET_FUNDED_HELD,
        shopId: order.shopId,
        amount: 194000,
      });
      expect(await refundFunding(manager, order)).toMatchObject({
        type: SHOP_LEDGER_TYPE.WALLET_FUNDED_HELD,
        shopId: order.shopId,
        amount: 194000,
      });
    });
    expect(
      await db.getRepository(ShopLedgerEntry).countBy({ orderId: order.id }),
    ).toBe(1);
    await db.getRepository(Order).update(order.id, {
      shippingFee: order.shippingFee + 1,
      total: order.total + 1,
    });
    const changed = await db
      .getRepository(Order)
      .findOneByOrFail({ id: order.id });
    expect(await refundFunding(db.manager, changed)).toBeNull();
    await db
      .getRepository(Order)
      .update(order.id, { subtotal: 199999, total: 229999 });
    const inconsistent = await db
      .getRepository(Order)
      .findOneByOrFail({ id: order.id });
    await expect(refundFunding(db.manager, inconsistent)).rejects.toThrow(
      'Invalid order money',
    );
  });
});
