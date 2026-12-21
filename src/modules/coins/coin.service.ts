import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { DataSource, EntityManager } from 'typeorm';

import { MAX_VND_AMOUNT } from '@/common/constants/money.constant';
import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Order } from '@/modules/order/entities';

import { COIN_POLICY, COIN_TRANSACTION_TYPE } from './constants/coin.constant';
import { CoinAccount, CoinTransaction } from './entities';
import type {
  CoinCheckout,
  CoinHistoryQueryInput,
  CoinOrder,
} from './schemas/coin.schema';

export async function verifiedOrderCoinDebit(
  manager: EntityManager,
  order: Order,
) {
  const amount = order.coinDiscount ?? 0;
  if (amount === 0) return true;
  if (!Number.isSafeInteger(amount) || amount < 0) return false;
  const debit = await manager.findOneBy(CoinTransaction, {
    orderId: order.id,
    type: COIN_TRANSACTION_TYPE.DEBIT,
  });
  return !!debit && debit.amount === amount && debit.buyerId === order.buyerId;
}

async function lockCoinAccount(manager: EntityManager, userId: string) {
  await manager
    .createQueryBuilder()
    .insert()
    .into(CoinAccount)
    .values({ userId })
    .orIgnore()
    .execute();
  return manager.findOneOrFail(CoinAccount, {
    where: { userId },
    lock: { mode: 'pessimistic_write' },
  });
}

export async function restoreSpentCoins(
  manager: EntityManager,
  buyerId: string,
  amount: number,
  orderId: string | null = null,
) {
  if (!amount) return;
  if (!Number.isSafeInteger(amount) || amount < 0)
    throw new ConflictException('Coin refund exceeds safe balance');
  if (orderId) {
    const prior = await manager.findOneBy(CoinTransaction, {
      orderId,
      type: COIN_TRANSACTION_TYPE.REFUND,
    });
    if (prior) {
      if (prior.buyerId !== buyerId || prior.amount !== amount)
        throw new ConflictException('Coin refund requires reconciliation');
      return;
    }
  }
  const account = await lockCoinAccount(manager, buyerId);
  const balance = account.balance + amount;
  if (balance > MAX_VND_AMOUNT)
    throw new ConflictException('Coin refund exceeds safe balance');
  account.balance = balance;
  await manager.save(CoinAccount, account);
  await manager.save(
    CoinTransaction,
    manager.create(CoinTransaction, {
      buyerId,
      orderId,
      type: COIN_TRANSACTION_TYPE.REFUND,
      amount,
    }),
  );
}

async function recordOrderDebit(manager: EntityManager, order: CoinOrder) {
  const amount = order.coinDiscount ?? 0;
  if (!amount) return null;
  const prior = await manager.findOneBy(CoinTransaction, {
    orderId: order.id,
    type: COIN_TRANSACTION_TYPE.DEBIT,
  });
  if (prior) {
    if (prior.buyerId !== order.buyerId || prior.amount !== amount)
      throw new ConflictException('Coin debit proof mismatch');
    return prior;
  }
  return manager.save(
    CoinTransaction,
    manager.create(CoinTransaction, {
      buyerId: order.buyerId,
      orderId: order.id,
      type: COIN_TRANSACTION_TYPE.DEBIT,
      amount,
    }),
  );
}

@Injectable()
export class CoinService {
  constructor(private readonly db: DataSource) {}

  async balance(userId: string) {
    const account = await this.db.manager.findOneBy(CoinAccount, { userId });
    return {
      balance: account?.balance ?? 0,
    };
  }

  async history(userId: string, query: Partial<CoinHistoryQueryInput> = {}) {
    const take = query.limit ?? 50;
    const skip = query.offset ?? 0;
    const [rewards, debits, refunds] = await Promise.all([
      this.db.manager.find(CoinTransaction, {
        where: { buyerId: userId, type: COIN_TRANSACTION_TYPE.REWARD },
        order: { createdAt: 'DESC', id: 'DESC' },
        take,
        skip,
      }),
      this.db.manager.find(CoinTransaction, {
        where: { buyerId: userId, type: COIN_TRANSACTION_TYPE.DEBIT },
        order: { createdAt: 'DESC', id: 'DESC' },
        take,
        skip,
      }),
      this.db.manager.find(CoinTransaction, {
        where: { buyerId: userId, type: COIN_TRANSACTION_TYPE.REFUND },
        order: { createdAt: 'DESC', id: 'DESC' },
        take,
        skip,
      }),
    ]);
    const orderIds = [
      ...new Set(
        [...rewards, ...debits, ...refunds]
          .map((tx) => tx.orderId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const orderCodes: Record<string, string> = {};
    if (orderIds.length > 0) {
      const rows = await this.db.manager.query<
        Array<{ id: string; orderCode: string }>
      >('SELECT id, "orderCode" FROM orders WHERE id = ANY($1::uuid[])', [
        orderIds,
      ]);
      for (const row of rows) {
        if (row.orderCode) orderCodes[row.id] = row.orderCode;
      }
    }
    return { rewards, debits, refunds, orderCodes };
  }

  async reserveCheckoutCoins(
    manager: EntityManager,
    checkout: CoinCheckout,
    amount: number,
    now: Date,
  ) {
    if (!checkout.expiresAt || checkout.expiresAt <= now)
      throw new BadRequestException('Checkout expired');
    const orders =
      checkout.subtotal === undefined
        ? await manager.findBy(Order, { checkoutId: checkout.id })
        : [];
    const subtotal =
      checkout.subtotal ??
      orders.reduce((sum, order) => sum + order.subtotal, 0);
    if (amount > Math.floor(subtotal / COIN_POLICY.SUBTOTAL_LIMIT_DIVISOR))
      throw new BadRequestException('Coins exceed 10% of merchandise subtotal');
    const delta = amount - (checkout.coinDiscount ?? 0);
    if (delta === 0) return;
    const account = await lockCoinAccount(manager, checkout.buyerId);
    if (delta > 0 && account.balance < delta)
      throw new BadRequestException('Insufficient available coins');
    const balance = account.balance - delta;
    if (balance > MAX_VND_AMOUNT)
      throw new ConflictException('Coin refund exceeds safe balance');
    account.balance = balance;
    await manager.save(CoinAccount, account);
  }

  async releaseCheckoutCoins(
    manager: EntityManager,
    checkout: Pick<CoinCheckout, 'buyerId' | 'coinDiscount'> & {
      status: string;
    },
  ) {
    if (checkout.status !== CHECKOUT_STATUS.HELD) return;
    const amount = checkout.coinDiscount ?? 0;
    if (!amount) return;
    const account = await lockCoinAccount(manager, checkout.buyerId);
    const balance = account.balance + amount;
    if (balance > MAX_VND_AMOUNT)
      throw new ConflictException('Coin refund exceeds safe balance');
    account.balance = balance;
    await manager.save(CoinAccount, account);
  }

  async recordOrderDebits(
    manager: EntityManager,
    checkout: Pick<CoinCheckout, 'buyerId' | 'coinDiscount'>,
    orders: CoinOrder[],
  ) {
    const expected = orders.reduce(
      (sum, order) => sum + (order.coinDiscount ?? 0),
      0,
    );
    if (expected !== (checkout.coinDiscount ?? 0))
      throw new BadRequestException('Coin allocation does not match checkout');
    if (orders.some((order) => order.buyerId !== checkout.buyerId))
      throw new BadRequestException('Coin source does not match order');
    for (const order of orders) {
      await recordOrderDebit(manager, order);
    }
  }

  async releaseOrderCoins(manager: EntityManager, order: CoinOrder) {
    await restoreSpentCoins(
      manager,
      order.buyerId,
      order.coinDiscount ?? 0,
      order.id,
    );
  }

  async grantPurchaseReward(
    manager: EntityManager,
    buyerId: string,
    orderId: string,
    amount: number,
  ) {
    const account = await lockCoinAccount(manager, buyerId);
    const prior = await manager.findOneBy(CoinTransaction, {
      orderId,
      type: COIN_TRANSACTION_TYPE.REWARD,
    });
    if (prior) {
      if (prior.buyerId !== buyerId || prior.amount !== amount)
        throw new BadRequestException('Purchase grant amount changed');
      return prior;
    }
    account.balance += amount;
    await manager.save(CoinAccount, account);
    return manager.save(
      CoinTransaction,
      manager.create(CoinTransaction, {
        orderId,
        buyerId,
        type: COIN_TRANSACTION_TYPE.REWARD,
        amount,
      }),
    );
  }
}
