import { randomUUID } from 'node:crypto';

import {
  CoinService,
  verifiedOrderCoinDebit,
} from '@/modules/coins/coin.service';
import { COIN_TRANSACTION_TYPE } from '@/modules/coins/constants/coin.constant';
import { CoinAccount, CoinTransaction } from '@/modules/coins/entities';
import type { Order } from '@/modules/order/entities';

import { adjudicationFixture } from '../support/adjudication-fixture';
import { createTestDatabase, TestDatabase } from '../support/database';

describe('Coin account, checkout holds, and reward transactions (PostgreSQL)', () => {
  let database: TestDatabase;
  let coins: CoinService;
  const now = new Date('2026-11-21T00:00:00Z');

  beforeAll(async () => {
    database = await createTestDatabase();
    coins = new CoinService(database.dataSource);
  });

  afterAll(async () => database?.destroy());

  async function grant(buyerId: string, orderId: string, amount = 100) {
    return database.dataSource.transaction((manager) =>
      coins.grantPurchaseReward(manager, buyerId, orderId, amount),
    );
  }

  it('enforces 10% cap, deducts balance on selection, and records DEBIT once', async () => {
    const f = await adjudicationFixture(database.dataSource);
    const rewardSource = await adjudicationFixture(database.dataSource);
    const buyerId = f.buyer.id;
    const checkoutId = randomUUID();

    const checkout = {
      id: checkoutId,
      buyerId,
      expiresAt: new Date(now.getTime() + 600_000),
      coinDiscount: 0,
      subtotal: 1000,
    };

    await expect(
      database.dataSource.transaction((manager) =>
        coins.reserveCheckoutCoins(manager, checkout, 50, now),
      ),
    ).rejects.toThrow('Insufficient');

    await grant(buyerId, rewardSource.order.id, 200);

    await expect(
      database.dataSource.transaction((manager) =>
        coins.reserveCheckoutCoins(manager, checkout, 101, now),
      ),
    ).rejects.toThrow('10%');

    await database.dataSource.transaction((manager) =>
      coins.reserveCheckoutCoins(manager, checkout, 50, now),
    );
    checkout.coinDiscount = 50;

    const order = {
      id: f.order.id,
      buyerId,
      coinDiscount: 50,
    } as Order;

    await database.dataSource.transaction(async (manager) => {
      await coins.recordOrderDebits(manager, checkout, [order]);
      await coins.recordOrderDebits(manager, checkout, [order]);
      expect(await verifiedOrderCoinDebit(manager, order)).toBe(true);
    });

    expect(
      await database.dataSource.manager.findOneByOrFail(CoinAccount, {
        userId: buyerId,
      }),
    ).toMatchObject({
      balance: 150,
    });
    expect(
      await database.dataSource.manager.countBy(CoinTransaction, {
        orderId: order.id,
        type: COIN_TRANSACTION_TYPE.DEBIT,
      }),
    ).toBe(1);
  });

  it('serializes concurrent grantPurchaseReward and concurrent commitCodCoins idempotently', async () => {
    const f = await adjudicationFixture(database.dataSource);
    const rewardSource = await adjudicationFixture(database.dataSource);
    const buyerId = f.buyer.id;
    const rewardOrderId = rewardSource.order.id;
    const [r1, r2] = await Promise.all([
      database.dataSource.transaction((manager) =>
        coins.grantPurchaseReward(manager, buyerId, rewardOrderId, 200),
      ),
      database.dataSource.transaction((manager) =>
        coins.grantPurchaseReward(manager, buyerId, rewardOrderId, 200),
      ),
    ]);
    expect(r1.id).toBe(r2.id);

    const checkout = {
      id: randomUUID(),
      buyerId,
      coinDiscount: 0,
      subtotal: 2000,
      expiresAt: new Date(now.getTime() + 600_000),
    };
    const codOrder = {
      id: f.order.id,
      buyerId,
      coinDiscount: 200,
    };
    await database.dataSource.transaction(async (manager) => {
      await coins.reserveCheckoutCoins(manager, checkout, 200, now);
      checkout.coinDiscount = 200;
      await coins.recordOrderDebits(manager, checkout, [codOrder]);
      await coins.recordOrderDebits(manager, checkout, [codOrder]);
    });

    expect(
      await database.dataSource.manager.countBy(CoinTransaction, {
        orderId: codOrder.id,
        type: COIN_TRANSACTION_TYPE.DEBIT,
      }),
    ).toBe(1);
    expect(
      await database.dataSource.manager.findOneByOrFail(CoinAccount, {
        userId: buyerId,
      }),
    ).toMatchObject({ balance: 0 });
  });

  it('updates checkout delta cleanly on re-selection and restores balance on release', async () => {
    const f = await adjudicationFixture(database.dataSource);
    const buyerId = f.buyer.id;
    await grant(buyerId, f.order.id, 100);
    const checkout = {
      id: randomUUID(),
      buyerId,
      coinDiscount: 0,
      status: 'HELD',
      subtotal: 1000,
      expiresAt: new Date(now.getTime() + 600_000),
    };

    await database.dataSource.transaction((manager) =>
      coins.reserveCheckoutCoins(manager, checkout, 30, now),
    );
    checkout.coinDiscount = 30;
    await database.dataSource.transaction((manager) =>
      coins.reserveCheckoutCoins(manager, checkout, 60, now),
    );
    checkout.coinDiscount = 60;

    expect(
      await database.dataSource.manager.findOneByOrFail(CoinAccount, {
        userId: buyerId,
      }),
    ).toMatchObject({ balance: 40 });

    await database.dataSource.transaction((manager) =>
      coins.releaseCheckoutCoins(manager, checkout),
    );
    expect(
      await database.dataSource.manager.findOneByOrFail(CoinAccount, {
        userId: buyerId,
      }),
    ).toMatchObject({ balance: 100 });
  });

  it('records DEBIT on COD placement and restores balance with REFUND when COD order is cancelled', async () => {
    const f = await adjudicationFixture(database.dataSource);
    const rewardSource = await adjudicationFixture(database.dataSource);
    const buyerId = f.buyer.id;
    await grant(buyerId, rewardSource.order.id, 100);
    const checkout = {
      id: randomUUID(),
      buyerId,
      coinDiscount: 0,
      expiresAt: new Date(now.getTime() + 600_000),
      subtotal: 1000,
    };
    const order = {
      id: f.order.id,
      buyerId,
      coinDiscount: 100,
    };

    await database.dataSource.transaction(async (manager) => {
      await coins.reserveCheckoutCoins(manager, checkout, 100, now);
      checkout.coinDiscount = 100;
      await coins.recordOrderDebits(manager, checkout, [order]);
      expect(
        await manager.findOneByOrFail(CoinTransaction, {
          orderId: order.id,
          type: COIN_TRANSACTION_TYPE.DEBIT,
        }),
      ).toMatchObject({ amount: 100 });

      await coins.releaseOrderCoins(manager, order);
      await coins.releaseOrderCoins(manager, order);
    });

    expect(
      await database.dataSource.manager.findOneByOrFail(CoinAccount, {
        userId: buyerId,
      }),
    ).toMatchObject({ balance: 100 });
    expect(
      await database.dataSource.manager.countBy(CoinTransaction, {
        orderId: order.id,
        type: COIN_TRANSACTION_TYPE.REFUND,
      }),
    ).toBe(1);
  });
});
