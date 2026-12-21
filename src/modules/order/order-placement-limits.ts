import { ConflictException } from '@nestjs/common';

import ms from 'ms';
import { type EntityManager, In, IsNull, Not } from 'typeorm';

import {
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_STATUS,
} from './constants/order.constant';
import { Order, OrderEvent } from './entities';
import type { OrderPaymentMethod } from './schemas/order.schema';

const MAX_ACTIVE_ORDERS = 5;
const MAX_BUYER_CANCELLATIONS = 5;
const CANCELLATION_WINDOW_MS = ms('48h');
const MAX_PREPAID_ORDERS_WHILE_RESTRICTED = 1;

export async function assertOrderPlacementLimits(
  manager: EntityManager,
  buyerId: string,
  paymentMethod: OrderPaymentMethod,
  newOrderCount: number,
  now: Date,
) {
  const reason = await getOrderPlacementRestriction(
    manager,
    buyerId,
    paymentMethod,
    newOrderCount,
    now,
  );
  if (reason) throw new ConflictException(reason);
}

export async function getOrderPlacementRestriction(
  manager: EntityManager,
  buyerId: string,
  paymentMethod: OrderPaymentMethod,
  newOrderCount: number,
  now: Date,
) {
  const cancellations = await manager
    .createQueryBuilder(Order, 'order')
    .innerJoin(OrderEvent, 'event', 'event."orderId" = order.id')
    .select(
      'COUNT(DISTINCT COALESCE(order.checkoutId, order.paymentId, order.walletDebitId, order.id))',
      'count',
    )
    .where('order.buyerId = :buyerId AND order.status = :status', {
      buyerId,
      status: ORDER_STATUS.CANCELLED,
    })
    .andWhere('event.action IN (:...actions)', {
      actions: [
        ORDER_EVENT_ACTION.BUYER_CANCELLED,
        ORDER_EVENT_ACTION.CANCEL_APPROVED,
      ],
    })
    .andWhere('event.createdAt > :cutoff', {
      cutoff: new Date(now.getTime() - CANCELLATION_WINDOW_MS),
    })
    .getRawOne<{ count: string }>();
  const restricted =
    Number(cancellations?.count ?? 0) >= MAX_BUYER_CANCELLATIONS;
  if (restricted && paymentMethod === ORDER_PAYMENT_METHOD.COD) {
    return 'COD is temporarily restricted due to repeated cancellations';
  }

  const activeOrderFilter = {
    buyerId,
    carrierReturnedAt: IsNull(),
    status: Not(
      In([
        ORDER_STATUS.DELIVERED,
        ORDER_STATUS.COMPLETED,
        ORDER_STATUS.CANCELLED,
        ORDER_STATUS.DISPUTE,
        ORDER_STATUS.RETURNS,
      ]),
    ),
  };
  const activeOrderCount = await manager.countBy(Order, activeOrderFilter);
  if (activeOrderCount + newOrderCount > MAX_ACTIVE_ORDERS) {
    return 'Active order limit reached across payment methods';
  }
  if (restricted) {
    const activePrepaidCount = await manager.countBy(Order, {
      ...activeOrderFilter,
      paymentMethod: Not(ORDER_PAYMENT_METHOD.COD),
    });
    if (
      activePrepaidCount + newOrderCount >
      MAX_PREPAID_ORDERS_WHILE_RESTRICTED
    ) {
      return 'Only one active prepaid order is allowed due to recent cancellations';
    }
  }
  return null;
}
