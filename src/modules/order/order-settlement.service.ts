import { ConflictException, Injectable, Logger } from '@nestjs/common';

import { DataSource, EntityManager, In } from 'typeorm';

import { hasFullCodReceipt } from '@/modules/cod/cod-receipt.service';
import { OPEN_DISPUTE_STATES } from '@/modules/dispute/constants/dispute.constant';
import { orderRefundDebit } from '@/modules/dispute/dispute-refund.service';
import { DisputeCase } from '@/modules/dispute/entities/dispute-case.entity';
import { DisputeIssue } from '@/modules/dispute/entities/dispute-issue.entity';
import { OutboxService } from '@/modules/event/outbox.service';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { ShopSettlement } from '@/modules/shop-finance/entities/shop-settlement.entity';

import {
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
  ORDER_STATUS,
} from './constants/order.constant';
import { Order, OrderEvent } from './entities';
import {
  DELIVERY_VERIFICATION_STATES,
  hasVerifiedSettlementWindow,
  requiresFulfillmentReview,
} from './order-delivery-verification';
import { recordOrderEvent } from './order-event.helper';
import { OrderFundingService } from './order-funding.service';
import {
  HYDRATE_ORDER_EVENT_ACTIONS,
  toOrderResponse,
} from './schemas/order.schema';

export function isSettlementWindowDue(
  order: Parameters<typeof hasVerifiedSettlementWindow>[0],
  now: Date,
) {
  return Boolean(
    hasVerifiedSettlementWindow(order) &&
    order.disputeDeadlineAt &&
    order.disputeDeadlineAt <= now,
  );
}

@Injectable()
export class OrderSettlementService {
  private readonly logger = new Logger(OrderSettlementService.name);
  private cursor: string | undefined;

  constructor(
    private readonly db: DataSource,
    private readonly orderFundingService: OrderFundingService,
    private readonly outboxService: OutboxService,
  ) {}

  async confirmReceipt(buyerId: string, orderId: string) {
    return this.db.transaction(async (manager) => {
      const now = new Date();
      const order = await manager.findOneOrFail(Order, {
        where: { id: orderId, buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const events = await manager.find(OrderEvent, {
        where: {
          orderId,
          action: In([...HYDRATE_ORDER_EVENT_ACTIONS]),
        },
        order: { createdAt: 'ASC', id: 'ASC' },
      });
      if (
        events.some(
          (event) => event.action === ORDER_EVENT_ACTION.RECEIPT_CONFIRMED,
        )
      ) {
        return toOrderResponse(order, events);
      }
      const shipment = await manager.findOneBy(Shipment, { orderId });
      const canConfirm =
        DELIVERY_VERIFICATION_STATES.includes(order.status) &&
        shipment &&
        !requiresFulfillmentReview(order, shipment);
      if (!canConfirm)
        throw new ConflictException(
          'Verified delivery is required to confirm receipt',
        );
      order.status = ORDER_STATUS.COMPLETED;
      await manager.save(order);
      await this.event(
        manager,
        orderId,
        ORDER_EVENT_ACTION.RECEIPT_CONFIRMED,
        now,
        buyerId,
      );
      return toOrderResponse(order, [
        ...events,
        {
          action: ORDER_EVENT_ACTION.RECEIPT_CONFIRMED,
          reason: null,
          createdAt: now,
        },
      ]);
    });
  }

  async settleOrder(orderId: string, options?: { bypassWindow?: boolean }) {
    return this.db.transaction(async (manager) => {
      const now = new Date();
      const order = await manager.findOneOrFail(Order, {
        where: { id: orderId },
        lock: { mode: 'pessimistic_write' },
      });
      const existing = await manager.findOneBy(ShopSettlement, { orderId });
      if (existing) return existing;
      const shipment = await manager.findOneBy(Shipment, { orderId });
      const canConsider =
        DELIVERY_VERIFICATION_STATES.includes(order.status) &&
        shipment &&
        !requiresFulfillmentReview(order, shipment);
      if (!canConsider) return null;
      const hasOpenDispute = await manager
        .createQueryBuilder(DisputeIssue, 'issue')
        .innerJoin(DisputeCase, 'dispute', 'dispute.id = issue.caseId')
        .where('dispute.orderId = :orderId', { orderId })
        .andWhere('issue.status IN (:...states)', {
          states: [...OPEN_DISPUTE_STATES],
        })
        .getExists();
      if (hasOpenDispute) return null;
      const windowDue = options?.bypassWindow
        ? true
        : isSettlementWindowDue(order, now);
      if (windowDue && order.status === ORDER_STATUS.DELIVERED) {
        order.status = ORDER_STATUS.COMPLETED;
        await manager.save(order);
        await this.event(
          manager,
          orderId,
          ORDER_EVENT_ACTION.COMPLETED,
          now,
          null,
        );
      }
      const credit = await this.orderFundingService.heldCredit(
        manager,
        order,
        shipment,
      );
      if (!credit) return null;
      if (!windowDue) return null;
      if (
        order.paymentMethod === ORDER_PAYMENT_METHOD.COD &&
        !(await hasFullCodReceipt(manager, order, shipment))
      )
        return null;
      const refundDebit = await orderRefundDebit(
        manager,
        order.id,
        order.shopId,
      );
      if (refundDebit > credit.amount)
        throw new ConflictException(
          'Refund deductions exceed this order funding',
        );
      const release = await manager.save(
        ShopSettlement,
        manager.create(ShopSettlement, {
          orderId,
          shopId: order.shopId,
          creditId: credit.id,
          amount: credit.amount - refundDebit,
          refundDebit,
          createdAt: now,
        }),
      );
      order.status = ORDER_STATUS.COMPLETED;
      await manager.save(order);
      await this.event(manager, orderId, ORDER_EVENT_ACTION.SETTLED, now, null);
      return release;
    });
  }

  async settleDue() {
    const candidates = this.db.manager
      .createQueryBuilder(Order, 'order')
      .select('order.id', 'id')
      .where('order.status IN (:...states)', {
        states: DELIVERY_VERIFICATION_STATES,
      })
      .andWhere(
        'NOT EXISTS (SELECT 1 FROM shop_settlements release WHERE release."orderId" = order.id)',
      )
      .orderBy('order.id', 'ASC')
      .limit(ORDER_POLICY.SETTLEMENT_BATCH_SIZE);
    if (this.cursor)
      candidates.andWhere('order.id > :cursor', { cursor: this.cursor });
    const orders = await candidates.getRawMany<{ id: string }>();
    for (const order of orders) {
      this.cursor = order.id;
      try {
        await this.settleOrder(order.id);
      } catch {
        this.logger.error({
          orderId: order.id,
          message: 'Settlement rolled back; retry on next scan',
        });
      }
    }
    if (orders.length < ORDER_POLICY.SETTLEMENT_BATCH_SIZE)
      this.cursor = undefined;
  }

  private async event(
    manager: EntityManager,
    orderId: string,
    action: OrderEvent['action'],
    now: Date,
    actorId: string | null,
  ) {
    await recordOrderEvent(manager, this.outboxService, {
      orderId,
      action,
      actorId,
      now,
    });
  }
}
