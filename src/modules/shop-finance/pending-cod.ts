import { type EntityManager, In } from 'typeorm';

import {
  matchesFullCodReceipt,
  receiptSums,
  type ReceiptTotals,
} from '@/modules/cod/cod-receipt.service';
import { CodReceipt } from '@/modules/cod/entities/cod-receipt.entity';
import { OPEN_DISPUTE_STATES } from '@/modules/dispute/constants/dispute.constant';
import { DisputeCase } from '@/modules/dispute/entities/dispute-case.entity';
import { DisputeIssue } from '@/modules/dispute/entities/dispute-issue.entity';
import {
  ORDER_PAYMENT_METHOD,
  ORDER_STATUS,
} from '@/modules/order/constants/order.constant';
import { Order, OrderDeliveryVerification } from '@/modules/order/entities';
import {
  DELIVERY_VERIFICATION_STATES,
  hasVerifiedSettlementWindow,
  requiresFulfillmentReview,
} from '@/modules/order/order-delivery-verification';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';

import { COD_HOLD_REASON } from './schemas/shop-finance.schema';

export async function readPendingCod(
  manager: EntityManager,
  shopId: string,
  offset: number,
  limit: number,
) {
  const orders = await manager
    .createQueryBuilder(Order, 'order')
    .where('order.shopId = :shopId AND order.paymentMethod = :method', {
      shopId,
      method: ORDER_PAYMENT_METHOD.COD,
    })
    .andWhere('order.status IN (:...states)', {
      states: [...DELIVERY_VERIFICATION_STATES, ORDER_STATUS.DISPUTE],
    })
    .andWhere('order.carrierReturnedAt IS NULL')
    .andWhere(
      'NOT EXISTS (SELECT 1 FROM shop_settlements release WHERE release."orderId" = "order".id)',
    )
    .orderBy('order.createdAt', 'DESC')
    .addOrderBy('order.id', 'DESC')
    .skip(offset)
    .take(limit)
    .getMany();
  if (!orders.length) return [];

  const ids = orders.map(({ id }) => id);
  const [shipments, verifications, receipts, openDisputes] = await Promise.all([
    manager.findBy(Shipment, { orderId: In(ids) }),
    manager.findBy(OrderDeliveryVerification, { orderId: In(ids) }),
    receiptSums(
      manager
        .createQueryBuilder(CodReceipt, 'receipt')
        .select('receipt.orderId', 'orderId'),
    )
      .where('receipt.orderId IN (:...ids)', { ids })
      .groupBy('receipt.orderId')
      .getRawMany<ReceiptTotals & { orderId: string }>(),
    manager
      .createQueryBuilder(DisputeCase, 'dispute')
      .select('dispute.orderId', 'orderId')
      .distinct(true)
      .innerJoin(DisputeIssue, 'issue', 'issue.caseId = dispute.id')
      .where('dispute.orderId IN (:...ids) AND issue.status IN (:...states)', {
        ids,
        states: [...OPEN_DISPUTE_STATES],
      })
      .getRawMany<{ orderId: string }>(),
  ]);
  const byOrder = <T extends { orderId: string }>(items: readonly T[]) =>
    new Map(items.map((item) => [item.orderId, item]));
  const shipmentByOrder = byOrder(shipments);
  const verificationByOrder = byOrder(verifications);
  const receiptByOrder = byOrder(receipts);
  const disputeByOrder = byOrder(openDisputes);
  const now = new Date();

  return orders.map((order) => {
    const shipment = shipmentByOrder.get(order.id);
    const verification = verificationByOrder.get(order.id) ?? null;
    const receipt = receiptByOrder.get(order.id) ?? {
      cashReceived: 0,
      feeDeducted: 0,
    };
    let reason: (typeof COD_HOLD_REASON)[keyof typeof COD_HOLD_REASON];
    if (disputeByOrder.has(order.id) || order.status === ORDER_STATUS.DISPUTE) {
      reason = COD_HOLD_REASON.DISPUTE_OPEN;
    } else if (
      !shipment ||
      requiresFulfillmentReview(order, shipment) ||
      !hasVerifiedSettlementWindow(order, verification)
    ) {
      reason = COD_HOLD_REASON.DELIVERY_REVIEW;
    } else if (verification && verification.disputeDeadlineAt > now) {
      reason = COD_HOLD_REASON.WAITING_DISPUTE_WINDOW;
    } else if (!matchesFullCodReceipt(order.total, shipment, receipt)) {
      reason = COD_HOLD_REASON.WAITING_COD_RECEIPT;
    } else {
      reason = COD_HOLD_REASON.WAITING_SETTLEMENT;
    }
    return {
      orderId: order.id,
      orderCode: order.orderCode,
      reason,
      expectedCod: order.total,
      cashReceived: receipt.cashReceived,
      feeDeducted: receipt.feeDeducted,
      disputeDeadlineAt: verification?.disputeDeadlineAt ?? null,
    };
  });
}
