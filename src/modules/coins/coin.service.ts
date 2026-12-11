import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';

import { DataSource, EntityManager, In } from 'typeorm';

import { MAX_VND_AMOUNT } from '@/common/constants/money.constant';
import { Order } from '@/modules/order/entities';

import { COIN_POLICY, COIN_RESERVATION_STATE } from './constants/coin.constant';
import {
  CoinAccount,
  CoinOrderDebit,
  CoinPurchaseReward,
  CoinReservation,
} from './entities';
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
  const debit = await manager.findOneBy(CoinOrderDebit, { orderId: order.id });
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
) {
  if (!amount) return;
  const account = await lockCoinAccount(manager, buyerId);
  const balance = account.balance + amount;
  if (!Number.isSafeInteger(amount) || amount < 0 || balance > MAX_VND_AMOUNT)
    throw new ConflictException('Coin refund exceeds safe balance');
  account.balance = balance;
  await manager.save(CoinAccount, account);
}

export async function consumeOrderCoins(
  manager: EntityManager,
  order: CoinOrder,
  now: Date,
) {
  const amount = order.coinDiscount ?? 0;
  const rows = await manager.find(CoinReservation, {
    where: {
      orderId: order.id,
      state: In([COIN_RESERVATION_STATE.COD, COIN_RESERVATION_STATE.HELD]),
    },
    lock: { mode: 'pessimistic_write' },
  });
  if (!rows.length) {
    const prior = await manager.findOneBy(CoinOrderDebit, {
      orderId: order.id,
    });
    if (prior) {
      if (!amount || prior.buyerId !== order.buyerId || prior.amount !== amount)
        throw new ConflictException('Coin debit requires reconciliation');
      return prior;
    }
    if (!amount) return null;
    throw new BadRequestException('Coin order reservation mismatch');
  }
  if (
    rows.some(
      (row) =>
        row.state === COIN_RESERVATION_STATE.HELD &&
        (!row.expiresAt || row.expiresAt <= now),
    )
  )
    throw new BadRequestException('Coin checkout reservation expired');
  if (amount !== rows.reduce((sum, row) => sum + row.amount, 0))
    throw new BadRequestException('Coin order reservation mismatch');
  if (!amount) return null;
  if (rows.some((row) => row.buyerId !== order.buyerId))
    throw new BadRequestException('Coin debit source mismatch');

  const account = await lockCoinAccount(manager, order.buyerId);
  account.heldBalance -= amount;
  await manager.save(CoinAccount, account);
  await manager.remove(CoinReservation, rows);
  return manager.save(
    CoinOrderDebit,
    manager.create(CoinOrderDebit, {
      orderId: order.id,
      buyerId: order.buyerId,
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
      heldBalance: account?.heldBalance ?? 0,
    };
  }

  async history(userId: string, query: Partial<CoinHistoryQueryInput> = {}) {
    const take = query.limit ?? 50;
    const skip = query.offset ?? 0;
    const [rewards, debits] = await Promise.all([
      this.db.manager.find(CoinPurchaseReward, {
        where: { buyerId: userId },
        order: { createdAt: 'DESC', id: 'DESC' },
        take,
        skip,
      }),
      this.db.manager.find(CoinOrderDebit, {
        where: { buyerId: userId },
        order: { createdAt: 'DESC', id: 'DESC' },
        take,
        skip,
      }),
    ]);
    return { rewards, debits };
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
    await this.releaseCheckoutCoins(manager, checkout.id);
    if (amount === 0) return [];
    const account = await lockCoinAccount(manager, checkout.buyerId);
    if (account.balance < amount)
      throw new BadRequestException('Insufficient available coins');
    account.balance -= amount;
    account.heldBalance += amount;
    await manager.save(CoinAccount, account);
    const reservation = await manager.save(
      CoinReservation,
      manager.create(CoinReservation, {
        checkoutId: checkout.id,
        orderId: null,
        buyerId: checkout.buyerId,
        amount,
        state: COIN_RESERVATION_STATE.HELD,
        expiresAt: checkout.expiresAt,
      }),
    );
    return [reservation];
  }

  async releaseCheckoutCoins(manager: EntityManager, checkoutId: string) {
    const rows = await manager.find(CoinReservation, {
      where: { checkoutId, state: COIN_RESERVATION_STATE.HELD },
      lock: { mode: 'pessimistic_write' },
    });
    if (!rows.length) return;
    for (const row of rows) {
      const account = await lockCoinAccount(manager, row.buyerId);
      account.heldBalance -= row.amount;
      account.balance += row.amount;
      await manager.save(CoinAccount, account);
    }
    await manager.remove(CoinReservation, rows);
  }

  async consumeCheckoutCoins(
    manager: EntityManager,
    checkoutId: string,
    orders: CoinOrder[],
    now: Date,
  ) {
    const rows = await manager.find(CoinReservation, {
      where: { checkoutId, state: COIN_RESERVATION_STATE.HELD },
      lock: { mode: 'pessimistic_write' },
    });
    if (!rows.length) {
      for (const order of orders) await this.verifyDebit(manager, order);
      return;
    }
    if (rows.some((row) => !row.expiresAt || row.expiresAt <= now))
      throw new BadRequestException('Coin checkout reservation expired');
    const heldAmount = rows.reduce((sum, row) => sum + row.amount, 0);
    const expected = orders.reduce(
      (sum, order) => sum + (order.coinDiscount ?? 0),
      0,
    );
    if (expected !== heldAmount)
      throw new BadRequestException('Coin allocation does not match checkout');
    const buyerId = rows[0].buyerId;
    if (
      rows.some((row) => row.buyerId !== buyerId) ||
      orders.some((order) => order.buyerId !== buyerId)
    )
      throw new BadRequestException('Coin source does not match order');

    const account = await lockCoinAccount(manager, buyerId);
    account.heldBalance -= heldAmount;
    await manager.save(CoinAccount, account);
    await manager.remove(CoinReservation, rows);

    for (const order of orders) {
      const amount = order.coinDiscount ?? 0;
      if (!amount) continue;
      await manager.save(
        CoinOrderDebit,
        manager.create(CoinOrderDebit, {
          orderId: order.id,
          buyerId,
          amount,
        }),
      );
    }
  }

  async commitCodCoins(
    manager: EntityManager,
    checkoutId: string,
    orders: CoinOrder[],
    now: Date,
  ) {
    const rows = await manager.find(CoinReservation, {
      where: { checkoutId, state: COIN_RESERVATION_STATE.HELD },
      lock: { mode: 'pessimistic_write' },
    });
    const expected = orders.reduce(
      (sum, order) => sum + (order.coinDiscount ?? 0),
      0,
    );
    if (!rows.length) {
      if (expected === 0) return;
      const orderIds = orders.map((order) => order.id);
      const committed = await manager.findBy(CoinReservation, {
        checkoutId,
        orderId: In(orderIds),
        state: In([
          COIN_RESERVATION_STATE.COD,
          COIN_RESERVATION_STATE.RELEASED,
        ]),
      });
      const debits = await manager.findBy(CoinOrderDebit, {
        orderId: In(orderIds),
      });
      const total =
        committed.reduce((sum, row) => sum + row.amount, 0) +
        debits.reduce((sum, row) => sum + row.amount, 0);
      if (total !== expected)
        throw new BadRequestException('COD coin reservation mismatch');
      return;
    }
    if (rows.some((row) => !row.expiresAt || row.expiresAt <= now))
      throw new BadRequestException('Coin checkout reservation expired');
    const heldAmount = rows.reduce((sum, row) => sum + row.amount, 0);
    if (expected !== heldAmount)
      throw new BadRequestException('Coin allocation does not match checkout');
    const { buyerId } = rows[0];
    if (
      rows.some((row) => row.buyerId !== buyerId) ||
      orders.some((order) => order.buyerId !== buyerId)
    )
      throw new BadRequestException('Coin source does not match order');

    await manager.remove(CoinReservation, rows);
    for (const order of orders) {
      const amount = order.coinDiscount ?? 0;
      if (!amount) continue;
      await manager.save(
        CoinReservation,
        manager.create(CoinReservation, {
          checkoutId,
          orderId: order.id,
          buyerId,
          amount,
          state: COIN_RESERVATION_STATE.COD,
          expiresAt: null,
        }),
      );
    }
  }

  private async verifyDebit(manager: EntityManager, order: CoinOrder) {
    const debit = await manager.findOneBy(CoinOrderDebit, {
      orderId: order.id,
    });
    if ((order.coinDiscount ?? 0) === 0 && !debit) return;
    if (
      !debit ||
      debit.amount !== order.coinDiscount ||
      debit.buyerId !== order.buyerId
    )
      throw new BadRequestException('Coin debit proof mismatch');
  }

  async releaseOrderCoins(manager: EntityManager, order: CoinOrder) {
    const rows = await manager.find(CoinReservation, {
      where: { orderId: order.id, state: COIN_RESERVATION_STATE.COD },
      lock: { mode: 'pessimistic_write' },
    });
    for (const row of rows) {
      const account = await lockCoinAccount(manager, row.buyerId);
      account.heldBalance -= row.amount;
      account.balance += row.amount;
      await manager.save(CoinAccount, account);
      row.state = COIN_RESERVATION_STATE.RELEASED;
      await manager.save(CoinReservation, row);
    }
  }

  async grantPurchaseReward(
    manager: EntityManager,
    buyerId: string,
    orderId: string,
    amount: number,
    now: Date = new Date(),
  ) {
    const account = await lockCoinAccount(manager, buyerId);
    const prior = await manager.findOneBy(CoinPurchaseReward, { orderId });
    if (prior) {
      if (prior.buyerId !== buyerId || prior.grantedAmount !== amount)
        throw new BadRequestException('Purchase grant amount changed');
      return prior;
    }
    account.balance += amount;
    await manager.save(CoinAccount, account);
    return manager.save(
      CoinPurchaseReward,
      manager.create(CoinPurchaseReward, {
        orderId,
        buyerId,
        grantedAmount: amount,
        entitlement: amount,
        recoveredAmount: 0,
        evaluatedAt: now,
      }),
    );
  }
}
