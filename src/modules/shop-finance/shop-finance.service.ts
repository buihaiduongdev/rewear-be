import { ConflictException, Injectable } from '@nestjs/common';

import { DataSource, EntityManager, In } from 'typeorm';

import {
  safeBalanceSchema,
  vndAmountSchema,
} from '@/common/schemas/money.schema';
import { type FinanceListInput } from '@/modules/cod/schemas/cod-reconciliation.schema';
import { shopRefundDeductions } from '@/modules/dispute/dispute-refund.service';
import { DisputeRefundCredit } from '@/modules/dispute/entities/dispute-refund-credit.entity';
import { Order } from '@/modules/order/entities';

import {
  ACTIVE_PAYOUT_STATUSES,
  PAYOUT_STATUS,
  SHOP_LEDGER_DEBIT_TYPES,
  SHOP_LEDGER_ENTRY_TYPE,
} from './constants/payout.constant';
import { ShopLedgerEntry, ShopPayout, ShopSettlement } from './entities';
import { readPendingCod } from './pending-cod';

export async function readShopPayoutBalance(
  manager: EntityManager,
  shopId: string,
  excludePayoutId?: string,
) {
  const settled = Number(
    (await manager.sum(ShopSettlement, 'amount', { shopId })) ?? 0,
  );
  const shippingDebit = Number(
    (await manager.sum(ShopLedgerEntry, 'amount', {
      shopId,
      type: In([...SHOP_LEDGER_DEBIT_TYPES]),
    })) ?? 0,
  );
  const paidOut = Number(
    (await manager.sum(ShopPayout, 'amount', {
      shopId,
      status: PAYOUT_STATUS.SUCCEEDED,
    })) ?? 0,
  );
  const lockedQb = manager
    .createQueryBuilder(ShopPayout, 'p')
    .select('COALESCE(SUM(p.amount), 0)', 'total')
    .where('p.shopId = :shopId', { shopId })
    .andWhere('p.status IN (:...statuses)', {
      statuses: [...ACTIVE_PAYOUT_STATUSES],
    });
  if (excludePayoutId) {
    lockedQb.andWhere('p.id <> :excludePayoutId', { excludePayoutId });
  }
  const lockedRow = await lockedQb.getRawOne<{ total: string }>();
  const payoutLocked = Number(lockedRow?.total ?? 0);

  const netPool = settled - shippingDebit;
  const paidOutDebt = Math.max(0, paidOut - netPool);
  const remaining = Math.max(0, netPool - paidOut);
  const heldShortfall = Math.max(0, payoutLocked - remaining);
  const available = Math.max(0, remaining - payoutLocked);

  return {
    available,
    payoutLocked,
    paidOut,
    paidOutDebt,
    heldShortfall,
    reviewHeld: 0,
    shippingDebit,
  };
}

@Injectable()
export class ShopFinanceService {
  constructor(private readonly db: DataSource) {}

  async recordCodShippingDebit(
    manager: EntityManager,
    order: Pick<Order, 'id' | 'shopId' | 'shippingFee'>,
    oneWayShippingFee: number,
    actorId: string | null = null,
  ) {
    const twoWayCost = oneWayShippingFee * 2;
    if (!vndAmountSchema.safeParse(twoWayCost).success)
      throw new ConflictException('Invalid 2-way COD shipping debit amount');
    if (twoWayCost === 0) return null;
    if (manager.queryRunner?.isTransactionActive && manager.findOne) {
      await manager.findOne(Order, {
        where: { id: order.id },
        lock: { mode: 'pessimistic_write' },
      });
    }
    const existing = await manager.findOneBy(ShopLedgerEntry, {
      orderId: order.id,
      type: SHOP_LEDGER_ENTRY_TYPE.COD_SHIPPING_DEBIT,
    });
    if (existing) {
      if (existing.shopId !== order.shopId || existing.amount !== twoWayCost)
        throw new ConflictException(
          'Shop COD shipping debit requires reconciliation',
        );
      return existing;
    }
    return manager.save(
      ShopLedgerEntry,
      manager.create(ShopLedgerEntry, {
        shopId: order.shopId,
        orderId: order.id,
        collectionId: null,
        type: SHOP_LEDGER_ENTRY_TYPE.COD_SHIPPING_DEBIT,
        amount: twoWayCost,
        actorId,
      }),
    );
  }

  async view(shopId: string, data: FinanceListInput) {
    const manager = this.db.manager;
    const offset = data.offset ?? 0;
    const [totals, history, pendingCod] = await Promise.all([
      this.readTotals(manager, shopId),
      this.readHistory(manager, shopId, offset),
      readPendingCod(manager, shopId, offset, 100),
    ]);
    return { shopId, ...totals, ...history, pendingCod };
  }

  private async readTotals(manager: EntityManager, shopId: string) {
    const [funding, deductions, payoutFunds] = await Promise.all([
      this.readFundingTotals(manager, shopId),
      shopRefundDeductions(manager, shopId),
      readShopPayoutBalance(manager, shopId),
    ]);
    const { funded, released, releasedRefundDebit, pending } = funding;
    const lateDebit = deductions.settled - releasedRefundDebit;
    const { available } = payoutFunds;
    const held = funded - deductions.funded - released + lateDebit;
    const receivable = pending - deductions.receivable;
    if (
      ![held, receivable, available, funded].every(
        (amount) => safeBalanceSchema.safeParse(amount).success,
      )
    )
      throw new ConflictException('Shop totals exceed safe amount range');
    return {
      held,
      receivable,
      available,
      payoutLocked: payoutFunds.payoutLocked,
      paidOut: payoutFunds.paidOut,
      paidOutDebt: payoutFunds.paidOutDebt,
      heldShortfall: payoutFunds.heldShortfall,
      reviewHeld: payoutFunds.reviewHeld,
      shippingDebit: payoutFunds.shippingDebit,
    };
  }

  private async readFundingTotals(manager: EntityManager, shopId: string) {
    const [heldRow, releasedRow] = await Promise.all([
      manager
        .createQueryBuilder(ShopLedgerEntry, 'entry')
        .select(
          'COALESCE(SUM(CASE WHEN entry.type IN (:...debitTypes) THEN 0 ELSE entry.amount END), 0)',
          'total',
        )
        .where('entry.shopId = :shopId', {
          shopId,
          debitTypes: [...SHOP_LEDGER_DEBIT_TYPES],
        })
        .getRawOne<{ total: string }>(),
      manager
        .createQueryBuilder(ShopSettlement, 'release')
        .select('COALESCE(SUM(release.amount),0)', 'total')
        .addSelect('COALESCE(SUM(release.refundDebit),0)', 'refundDebit')
        .where('release.shopId = :shopId', {
          shopId,
        })
        .getRawOne<{ total: string; refundDebit: string }>(),
    ]);
    return {
      funded: Number(heldRow?.total ?? 0),
      released: Number(releasedRow?.total ?? 0),
      releasedRefundDebit: Number(releasedRow?.refundDebit ?? 0),
      pending: 0,
    };
  }

  private async readHistory(
    manager: EntityManager,
    shopId: string,
    offset: number,
  ) {
    const query = {
      where: { shopId },
      order: { createdAt: 'DESC' as const, id: 'DESC' as const },
      take: 100,
      skip: offset,
    };
    const [entries, settlements, refunds] = await Promise.all([
      manager.find(ShopLedgerEntry, query),
      manager.find(ShopSettlement, query),
      manager.find(DisputeRefundCredit, query),
    ]);
    const orderIds = [
      ...new Set(
        [...entries, ...settlements, ...refunds].map(({ orderId }) => orderId),
      ),
    ];
    const orders = orderIds.length
      ? await manager.find(Order, {
          select: {
            id: true,
            orderCode: true,
            subtotal: true,
            commissionBasisPoints: true,
          },
          where: { shopId, id: In(orderIds) },
        })
      : [];
    const orderById = new Map(orders.map((order) => [order.id, order]));
    return {
      refunds: refunds.map((refund) => ({
        ...refund,
        orderCode: orderById.get(refund.orderId)?.orderCode ?? null,
      })),
      settlements: settlements.map(({ id, orderId, amount, createdAt }) => {
        const order = orderById.get(orderId);
        const subtotal = order ? order.subtotal : null;
        const platformFee = order
          ? Math.round((order.subtotal * order.commissionBasisPoints) / 10_000)
          : null;
        return {
          id,
          orderId,
          orderCode: order?.orderCode ?? null,
          subtotal,
          platformFee,
          amount,
          createdAt,
        };
      }),
      entries: entries.map(({ id, orderId, type, amount, createdAt }) => ({
        id,
        orderId,
        orderCode: orderById.get(orderId)?.orderCode ?? null,
        type,
        amount,
        createdAt,
      })),
      collections: [],
    };
  }
}
