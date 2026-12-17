import assert from 'node:assert/strict';
import { randomInt, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

import ms from 'ms';

import { loadTypeScriptModule } from './support/typescript-module-loader.mjs';

const load = (file) => loadTypeScriptModule(new URL(file, import.meta.url));
const policy = await load('../src/modules/payment/policies/payment.policy.ts');
class Checkout {}
class Product {}
class Shop {}
class User {}
class Cart {}
class CartItem {}
class PaymentAttempt {}
class WalletTransaction {}
class Order {}
class OrderEvent {}
class CoinService {
  async consumeCheckoutCoins(_manager, _checkoutId, orders) {
    assert.equal(
      orders.reduce((sum, order) => sum + (order.coinDiscount ?? 0), 0),
      0,
    );
  }
}
class ApplicationError extends Error {}
const In = (values) => ({ values });
const generatePayosOrderCode = () => Date.now() * 1000 + randomInt(1000);
const orderConstants = await load('../src/modules/order/constants/order.constant.ts');
const eventConstants = await load('../src/modules/event/constants/event-type.constant.ts');
async function createOrdersFromSnapshots(manager, outboxService, input) {
  const { checkoutId, buyerId, paymentMethod, paymentId = null, walletDebitId = null, actorId, snapshots, now } = input;
  const orders = [];
  for (const snapshot of snapshots) {
    const coinDiscount = snapshot.coinDiscount ?? 0;
    const order = await manager.save(
      Order,
      manager.create(Order, {
        checkoutOrderId: snapshot.checkoutOrderId,
        checkoutId,
        buyerId,
        shopId: snapshot.shopId,
        shopName: snapshot.shopName,
        paymentMethod,
        paymentId,
        walletDebitId,
        subtotal: snapshot.subtotal,
        shippingFee: snapshot.shippingFee,
        coinDiscount,
        total: snapshot.subtotal + snapshot.shippingFee - coinDiscount,
        address: snapshot.address,
        items: snapshot.items,
        status: orderConstants.ORDER_STATUS.PENDING,
        commissionBasisPoints: orderConstants.ORDER_POLICY.DEFAULT_COMMISSION_BASIS_POINTS,
        sellerConfirmBy: new Date(now.getTime() + orderConstants.ORDER_POLICY.SELLER_CONFIRM_WINDOW_MS),
      }),
    );
    await manager.save(OrderEvent, manager.create(OrderEvent, { orderId: order.id, action: orderConstants.ORDER_EVENT_ACTION.PAID, actorId, reason: null, createdAt: now }));
    await outboxService.record(manager, { eventType: eventConstants.EVENT_TYPES.ORDER_CREATED, resourceId: order.id, payload: { orderId: order.id, buyerId: order.buyerId, shopId: order.shopId } });
    await manager.update(Product, { id: In(snapshot.items.map((i) => i.productId)), reservationId: checkoutId, status: 'HELD' }, { status: 'SOLD', heldUntil: null, reservationId: null, soldOrderId: order.id, soldAt: now });
    orders.push(order);
  }
  return orders;
}
async function clearCheckoutCartItems(manager, buyerId, productIds) {
  const cart = await manager.findOneBy(Cart, { userId: buyerId });
  if (cart && productIds.length > 0) await manager.delete(CartItem, { cartId: cart.id, productId: In(productIds) });
}
const deps = {
  ms,
  randomUUID,
  generatePayosOrderCode,
  createOrdersFromSnapshots,
  clearCheckoutCartItems,
  assertActiveCheckoutShops: async (manager, orders) => {
    const ids = [...new Set(orders.map((order) => order.shopId))];
    const shops = await manager.find(Shop, { where: { id: In(ids), status: 'ACTIVE' } });
    if (shops.length !== ids.length) throw new ApplicationError('Active shop not found');
  },
  assertOrderPlacementLimits: async () => {},
  getOrderPlacementRestriction: async () => null,
  In,
  ...policy,
  ...(await load('../src/modules/payment/constants/payment.constant.ts')),
  ...(await load('../src/modules/checkout/constants/checkout.constant.ts')),
  ...(await load('../src/common/constants/money.constant.ts')),
  ...(await load('../src/modules/order/constants/order.constant.ts')),
  ...(await load('../src/modules/event/constants/event-type.constant.ts')),
  OutboxService: class {
    record() {}
  },
  Checkout,
  Product,
  Shop,
  User,
  Cart,
  CartItem,
  PaymentAttempt,
  WalletTransaction,
  Order,
  OrderEvent,
  CoinService,
  RECONCILIATION_MODE: { EVIDENCE: 'EVIDENCE', SIMULATION: 'SIMULATION' },
  ProductStatus: { HELD: 'HELD', SOLD: 'SOLD' },
  ShopStatus: { ACTIVE: 'ACTIVE' },
  ConflictException: ApplicationError,
  NotFoundException: ApplicationError,
  UnauthorizedException: ApplicationError,
  ServiceUnavailableException: ApplicationError,
};
globalThis.__paymentServiceTestDependencies = deps;
const original = await readFile(
  new URL('../src/modules/payment/payment.service.ts', import.meta.url),
  'utf8',
);
const transformed = original
  .replace(/^import[\s\S]*?from ['"][^'"]+['"];\s*/gm, '')
  .replace(/@Injectable\(\)/g, '')
  .replace(/@Inject\(forwardRef\(\(\) => [^)]+\)\)/g, '')
  .replace(/@Inject\([^)]+\)/g, '');
const { PaymentService } = await import(
  `data:text/javascript;base64,${Buffer.from(`const { ${Object.keys(deps).join(', ')} } = globalThis.__paymentServiceTestDependencies;\n${stripTypeScriptTypes(transformed, { mode: 'transform' })}\n//# sourceURL=payment-service-under-test.js`).toString('base64')}`
);

function setup() {
  const tables = new Map();
  const rows = (type) => {
    if (!tables.has(type)) tables.set(type, []);
    return tables.get(type);
  };
  const matches = (row, where) =>
    Object.entries(where).every(([key, value]) =>
      value && typeof value === 'object' && 'values' in value
        ? value.values.includes(row[key])
        : row[key] === value,
    );
  const manager = {
    query: async () => [],
    find: async (type, options) =>
      rows(type).filter((row) => matches(row, options.where)),
    findOneBy: async (type, where) =>
      rows(type).find((row) => matches(row, where)) ?? null,
    findOneByOrFail: async (type, where) => {
      const row = await manager.findOneBy(type, where);
      if (!row) throw new Error('Not found');
      return row;
    },
    findOne: async (type, options) => manager.findOneBy(type, options.where),
    findOneOrFail: async (type, options) =>
      manager.findOneByOrFail(type, options.where),
    existsBy: async (type, where) =>
      rows(type).some((row) => matches(row, where)),
    create: (type, input) => Object.assign(new type(), input),
    save: async (type, input) => {
      if (!input) {
        input = type;
        type = input.constructor;
      }
      input.id ??= randomUUID();
      input.createdAt ??= new Date(1000);
      if (!rows(type).some((row) => row.id === input.id))
        rows(type).push(input);
      return input;
    },
    update: async (type, where, changes) => {
      const found = rows(type).filter((row) =>
        matches(row, typeof where === 'string' ? { id: where } : where),
      );
      found.forEach((row) => Object.assign(row, changes));
      return { affected: found.length };
    },
    delete: async () => {},
  };
  let queue = Promise.resolve();
  const db = {
    getRepository: (type) => ({
      findOneByOrFail: (where) => manager.findOneByOrFail(type, where),
      findOneBy: (where) => manager.findOneBy(type, where),
      find: (options) => manager.find(type, options),
      update: (where, changes) => manager.update(type, where, changes),
    }),
    transaction: (run) => {
      const result = queue.then(() => run(manager));
      queue = result.catch(() => {});
      return result;
    },
  };
  const checkout = Object.assign(new Checkout(), {
    id: 'checkout',
    buyerId: 'buyer',
    status: 'HELD',
    expiresAt: new Date(Date.now() + 600_000),
    requestedProductIds: ['product'],
  });
  rows(Checkout).push(checkout);
  rows(Product).push({
    id: 'product',
    status: 'HELD',
    reservationId: checkout.id,
  });
  rows(Shop).push({ id: 'shop', status: 'ACTIVE' });
  const snapshot = [
    {
      checkoutOrderId: 'provisional-order',
      shopId: 'shop',
      shopName: 'Shop',
      subtotal: 200000,
      shippingFee: 30000,
      address: {},
      items: [{ productId: 'product', price: 200000 }],
    },
  ];
  let createCalls = 0;
  const client = {
    createPaymentLink: async (input) => {
      createCalls++;
      return {
        orderCode: input.orderCode,
        paymentLinkId: 'plink-1',
        status: 'PENDING',
        checkoutUrl: 'https://pay.payos.vn/web/plink-1',
        qrCode: 'qr',
      };
    },
  };
  const walletCredits = [];
  const service = new PaymentService(
    db,
    client,
    {
      quote: async () => ({}),
      snapshot: async () => snapshot,
    },
    { record: async () => undefined },
    new CoinService(),
    {
      creditLatePaymentRefund: async (_manager, input) => {
        if (!walletCredits.some((row) => row.paymentId === input.paymentId)) {
          walletCredits.push(input);
        }
      },
    },
  );
  return {
    service,
    rows,
    checkout,
    client,
    walletCredits,
    calls: () => createCalls,
  };
}

const paid = (attemptOrOrderCode, transId = 'FT24001', amount = 230000) => ({
  orderCode:
    typeof attemptOrOrderCode === 'object'
      ? Number(attemptOrOrderCode.providerOrderCode)
      : attemptOrOrderCode,
  status: 'PAID',
  amount,
  amountPaid: amount,
  providerTransId: transId,
});

test('same client request, including concurrent calls, creates only one provider request', async () => {
  const f = setup();
  const result = await Promise.all([
    f.service.create('buyer', 'checkout', { requestId: 'request' }),
    f.service.create('buyer', 'checkout', { requestId: 'request' }),
  ]);
  assert.equal(result[0].id, result[1].id);
  assert.equal(f.calls(), 1);
  await assert.rejects(f.service.findMine('stranger', result[0].id));
  await assert.rejects(
    f.service.create('buyer', 'checkout', { requestId: 'another' }),
  );
});

test('duplicate settlement is monotonic, creates one pending order, and reserves 24 hours', async () => {
  const f = setup();
  const before = Date.now();
  await f.service.create('buyer', 'checkout', { requestId: 'request' });
  const attempt = f.rows(PaymentAttempt)[0];
  await Promise.all([
    f.service.applyResult(attempt.id, paid(attempt)),
    f.service.applyResult(attempt.id, paid(attempt)),
  ]);
  await f.service.applyResult(attempt.id, {
    ...paid(attempt),
    status: 'CANCELLED',
  });
  const after = Date.now();
  assert.equal(f.rows(Order).length, 1);
  assert.equal(f.checkout.status, 'COMPLETED');
  assert.equal(f.rows(Product)[0].status, 'SOLD');
  const confirmBy = f.rows(Order)[0].sellerConfirmBy.getTime();
  assert.ok(
    confirmBy >= before + 86_400_000 && confirmBy <= after + 86_400_000,
  );
});

test('create response arriving after webhook never overwrites settlement', async () => {
  const f = setup();
  f.client.createPaymentLink = async (input) => {
    const attempt = f.rows(PaymentAttempt)[0];
    await f.service.applyResult(attempt.id, paid(input.orderCode));
    return {
      orderCode: input.orderCode,
      paymentLinkId: 'plink-1',
      status: 'PENDING',
      checkoutUrl: 'https://pay.payos.vn/web/plink-1',
      qrCode: 'qr',
    };
  };
  assert.equal(
    (await f.service.create('buyer', 'checkout', { requestId: 'request' }))
      .state,
    'PAID',
  );
});

test('cancelled/expired and wrong amounts credit buyer wallet directly without reviving or selling stock', async () => {
  for (const change of ['CANCELLED', 'EXPIRED', 'wrong-amount']) {
    const f = setup();
    await f.service.create('buyer', 'checkout', { requestId: 'request' });
    const attempt = f.rows(PaymentAttempt)[0];
    if (change !== 'wrong-amount') f.checkout.status = change;
    const paidAmount = change === 'wrong-amount' ? 220000 : 230000;
    await f.service.applyResult(
      attempt.id,
      paid(attempt, 'FT24001', paidAmount),
    );
    assert.equal(f.rows(Order).length, 0);
    assert.equal(f.rows(Product)[0].status, 'HELD');
    assert.equal(attempt.state, 'REFUNDED');
    assert.equal(f.walletCredits.length, 1);
    assert.equal(f.walletCredits[0].amount, paidAmount);
  }
});

test('repeated webhooks after settlement or refund are idempotent without duplicating orders or credits', async () => {
  const f = setup();
  await f.service.create('buyer', 'checkout', { requestId: 'request' });
  const attempt = f.rows(PaymentAttempt)[0];
  await f.service.applyResult(attempt.id, paid(attempt));
  await f.service.applyResult(attempt.id, paid(attempt, 'FT24002'));
  assert.equal(f.rows(Order).length, 1);
  assert.equal(f.walletCredits.length, 0);

  const late = setup();
  await late.service.create('buyer', 'checkout', { requestId: 'req-late' });
  const a2 = late.rows(PaymentAttempt)[0];
  late.checkout.status = 'CANCELLED';
  await late.service.applyResult(a2.id, paid(a2, 'FT24003'));
  await late.service.applyResult(a2.id, paid(a2, 'FT24003'));
  assert.equal(a2.state, 'REFUNDED');
  assert.equal(late.walletCredits.length, 1);
});
