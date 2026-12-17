import { randomUUID } from 'node:crypto';

import type { DataSource, EntityManager } from 'typeorm';

import { CoinRewardService } from '@/modules/coins/coin-reward.service';
import { CoinRewardWorker } from '@/modules/coins/coin-reward.worker';
import {
  CoinService,
  verifiedOrderCoinDebit,
} from '@/modules/coins/coin.service';
import { COIN_TRANSACTION_TYPE } from '@/modules/coins/constants/coin.constant';
import { CoinAccount, CoinTransaction } from '@/modules/coins/entities';
import { ORDER_POLICY } from '@/modules/order/constants/order.constant';
import type { Order } from '@/modules/order/entities';

function createInMemoryManager() {
  const accounts = new Map<string, CoinAccount>();
  const transactions: CoinTransaction[] = [];

  const matchWhere = (row: Record<string, any>, where: Record<string, any>) =>
    Object.entries(where).every(([k, v]) => {
      if (v && typeof v === 'object' && '_type' in v && v._type === 'in') {
        return v._value.includes(row[k]);
      }
      return row[k] === v;
    });

  const manager = {
    queryRunner: { isTransactionActive: true },
    createQueryBuilder: () => ({
      insert: () => ({
        into: () => ({
          values: ({ userId }: { userId: string }) => ({
            orIgnore: () => ({
              execute: async () => {
                if (!accounts.has(userId)) {
                  accounts.set(userId, {
                    id: randomUUID(),
                    userId,
                    balance: 0,
                  } as CoinAccount);
                }
              },
            }),
          }),
        }),
      }),
    }),
    create: (_entity: unknown, value: Record<string, unknown>) => ({
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
      ...value,
    }),
    save: async (entity: unknown, value: any) => {
      if (entity === CoinAccount) {
        accounts.set(value.userId, value);
        return value;
      }
      if (entity === CoinTransaction) {
        const idx = transactions.findIndex((r) => r.id === value.id);
        if (idx >= 0) transactions[idx] = value;
        else transactions.push(value);
        return value;
      }
      return value;
    },
    findOneOrFail: async (entity: unknown, opts: { where: any }) => {
      if (entity === CoinAccount) {
        const found = accounts.get(opts.where.userId);
        if (!found) throw new Error('Account not found');
        return found;
      }
      throw new Error('Unsupported entity');
    },
    findOneBy: async (entity: unknown, where: any) => {
      if (entity === CoinTransaction)
        return transactions.find((r) => matchWhere(r, where)) ?? null;
      return null;
    },
  };

  return {
    manager: manager as unknown as EntityManager,
    accounts,
    transactions,
  };
}

describe('CoinService flat balance, debit, refund, and purchase rewards', () => {
  const coins = new CoinService({} as DataSource);
  const now = new Date('2026-11-25T00:00:00Z');

  it('grants purchase rewards, caps checkout selection at 10%, and records verified order debits', async () => {
    const store = createInMemoryManager();
    const buyerId = randomUUID();
    const rewardOrderId = randomUUID();

    await coins.grantPurchaseReward(store.manager, buyerId, rewardOrderId, 500);
    expect(store.accounts.get(buyerId)?.balance).toBe(500);

    const checkout = {
      id: randomUUID(),
      buyerId,
      coinDiscount: 0,
      subtotal: 4000,
      expiresAt: new Date(now.getTime() + 600_000),
    };

    await expect(
      coins.reserveCheckoutCoins(store.manager, checkout, 401, now),
    ).rejects.toThrow('10%');

    await coins.reserveCheckoutCoins(store.manager, checkout, 400, now);
    checkout.coinDiscount = 400;
    expect(store.accounts.get(buyerId)).toMatchObject({
      balance: 100,
    });

    const order = {
      id: randomUUID(),
      buyerId,
      coinDiscount: 400,
    } as Order;

    await coins.recordOrderDebits(store.manager, checkout, [order]);
    expect(
      store.transactions.filter((t) => t.type === COIN_TRANSACTION_TYPE.DEBIT),
    ).toHaveLength(1);
    expect(store.accounts.get(buyerId)).toMatchObject({
      balance: 100,
    });
    expect(await verifiedOrderCoinDebit(store.manager, order)).toBe(true);
  });

  it('commits COD debits idempotently and refunds cancelled COD orders once', async () => {
    const store = createInMemoryManager();
    const buyerId = randomUUID();
    const rewardedOrderId = randomUUID();

    await coins.grantPurchaseReward(
      store.manager,
      buyerId,
      rewardedOrderId,
      500,
    );

    const checkout = {
      id: randomUUID(),
      buyerId,
      coinDiscount: 0,
      subtotal: 5000,
      expiresAt: new Date(now.getTime() + 600_000),
    };
    const codOrder = {
      id: randomUUID(),
      buyerId,
      coinDiscount: 300,
    };

    await coins.reserveCheckoutCoins(store.manager, checkout, 300, now);
    checkout.coinDiscount = 300;
    await coins.recordOrderDebits(store.manager, checkout, [codOrder]);
    await coins.recordOrderDebits(store.manager, checkout, [codOrder]);
    expect(
      store.transactions.filter((t) => t.type === COIN_TRANSACTION_TYPE.DEBIT),
    ).toEqual([
      expect.objectContaining({
        orderId: codOrder.id,
        type: COIN_TRANSACTION_TYPE.DEBIT,
        amount: 300,
      }),
    ]);

    await coins.releaseOrderCoins(store.manager, codOrder);
    await coins.releaseOrderCoins(store.manager, codOrder);
    expect(store.accounts.get(buyerId)).toMatchObject({
      balance: 500,
    });
  });

  it('advances evaluateDue() cursor past unfunded/null batches and resets at tail', async () => {
    const batchSize = ORDER_POLICY.SETTLEMENT_BATCH_SIZE;
    const firstBatch = Array.from({ length: batchSize }, (_, i) => ({
      id: `00000000-0000-0000-0000-${String(i + 1).padStart(12, '0')}`,
    }));
    const secondBatch = [{ id: '00000000-0000-0000-0000-000000000999' }];
    const seenCursors: (string | undefined)[] = [];
    let call = 0;

    const makeQb = () => {
      let currentCursor: string | undefined;
      const qb: any = {
        innerJoin: () => qb,
        leftJoin: () => qb,
        select: () => qb,
        where: () => qb,
        andWhere: (clause: unknown, params?: Record<string, any>) => {
          if (typeof clause === 'function') clause(qb);
          if (params?.cursor) currentCursor = params.cursor;
          return qb;
        },
        subQuery: () => qb,
        from: () => qb,
        getQuery: () => '(SELECT 1)',
        orderBy: () => qb,
        limit: () => qb,
        getRawMany: async () => {
          seenCursors.push(currentCursor);
          return call++ === 0 ? firstBatch : secondBatch;
        },
      };
      return qb;
    };

    const db = {
      manager: { createQueryBuilder: () => makeQb() },
    } as unknown as DataSource;
    const service = new CoinRewardService(db, coins);
    const evaluateSpy = jest.spyOn(service, 'evaluate').mockResolvedValue(null);

    await service.evaluateDue();
    await service.evaluateDue();
    await service.evaluateDue();

    expect(seenCursors).toEqual([
      undefined,
      firstBatch[firstBatch.length - 1].id,
      undefined,
    ]);
    expect(evaluateSpy).toHaveBeenCalledTimes(batchSize + 2);
  });

  it('exposes a non-overlapping public run() method on CoinRewardWorker without timers', async () => {
    const evaluateDue = jest.fn().mockResolvedValue(undefined);
    const worker = new CoinRewardWorker({ evaluateDue } as any);
    await worker.run();
    expect(evaluateDue).toHaveBeenCalledTimes(1);
  });
});
