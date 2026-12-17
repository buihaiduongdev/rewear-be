import { Injectable, Logger } from '@nestjs/common';

import { DataSource } from 'typeorm';

import { OPEN_DISPUTE_STATES } from '@/modules/dispute/constants/dispute.constant';
import { DisputeCase } from '@/modules/dispute/entities/dispute-case.entity';
import { DisputeIssue } from '@/modules/dispute/entities/dispute-issue.entity';
import { DisputeRefundCredit } from '@/modules/dispute/entities/dispute-refund-credit.entity';
import {
  ORDER_POLICY,
  ORDER_STATUS,
} from '@/modules/order/constants/order.constant';
import { Order, OrderDeliveryVerification } from '@/modules/order/entities';
import { hasVerifiedSettlementWindow } from '@/modules/order/order-delivery-verification';

import { CoinService } from './coin.service';
import { COIN_POLICY, COIN_TRANSACTION_TYPE } from './constants/coin.constant';
import { CoinTransaction } from './entities';

const PURCHASE_REWARD_DIVISOR = COIN_POLICY.PURCHASE_REWARD_DIVISOR;

export function purchaseRewardAmount(
  subtotal: number,
  coinDiscount: number,
  itemRefunds: number,
) {
  return Math.floor(
    Math.max(0, subtotal - coinDiscount - itemRefunds) /
      PURCHASE_REWARD_DIVISOR,
  );
}

@Injectable()
export class CoinRewardService {
  private readonly logger = new Logger(CoinRewardService.name);
  private cursor: string | null = null;

  constructor(
    private readonly db: DataSource,
    private readonly coinService: CoinService,
  ) {}

  async evaluate(orderId: string) {
    return this.db.transaction(async (manager) => {
      const now = new Date();
      const order = await manager.findOneOrFail(Order, {
        where: { id: orderId },
        lock: { mode: 'pessimistic_write' },
      });
      const prior = await manager.findOneBy(CoinTransaction, {
        orderId,
        type: COIN_TRANSACTION_TYPE.REWARD,
      });
      if (prior) return prior;
      if (order.status !== ORDER_STATUS.COMPLETED) return null;
      if (!order.disputeDeadlineAt || order.disputeDeadlineAt > now)
        return null;
      const verification = await manager.findOneBy(OrderDeliveryVerification, {
        orderId,
      });
      if (!hasVerifiedSettlementWindow(order, verification)) return null;
      const hasOpenDispute = await manager
        .createQueryBuilder(DisputeIssue, 'issue')
        .innerJoin(DisputeCase, 'dispute', 'dispute.id = issue.caseId')
        .where('dispute.orderId = :orderId', { orderId })
        .andWhere('issue.status IN (:...states)', {
          states: [...OPEN_DISPUTE_STATES],
        })
        .getExists();
      if (hasOpenDispute) return null;
      const refunds = await manager.findBy(DisputeRefundCredit, { orderId });
      const target = purchaseRewardAmount(
        order.subtotal,
        order.coinDiscount ?? 0,
        refunds.reduce((sum, row) => sum + row.amount - row.coinAmount, 0),
      );
      if (!target) return null;
      return this.coinService.grantPurchaseReward(
        manager,
        order.buyerId,
        orderId,
        target,
      );
    });
  }

  async evaluateDue() {
    const query = this.db.manager
      .createQueryBuilder(Order, 'o')
      .leftJoin(
        CoinTransaction,
        'reward',
        'reward.orderId = o.id AND reward.type = :rewardType',
        { rewardType: COIN_TRANSACTION_TYPE.REWARD },
      )
      .select('o.id', 'id')
      .where('o.status = :status', { status: ORDER_STATUS.COMPLETED })
      .andWhere('o."disputeDeadlineAt" <= :now', { now: new Date() })
      .andWhere('reward.id IS NULL')
      .andWhere('o.subtotal - COALESCE(o."coinDiscount", 0) >= :minSubtotal', {
        minSubtotal: COIN_POLICY.PURCHASE_REWARD_DIVISOR,
      })
      .orderBy('o.id', 'ASC')
      .limit(ORDER_POLICY.SETTLEMENT_BATCH_SIZE);

    if (this.cursor) query.andWhere('o.id > :cursor', { cursor: this.cursor });

    const rows = await query.getRawMany<{ id: string }>();
    for (const row of rows) {
      this.cursor = row.id;
      try {
        await this.evaluate(row.id);
      } catch {
        this.logger.error(`Purchase reward requires retry for order ${row.id}`);
      }
    }
    if (rows.length < ORDER_POLICY.SETTLEMENT_BATCH_SIZE) this.cursor = null;
  }
}
