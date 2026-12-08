import type { EntityManager } from 'typeorm';

import { GHN_SHIPMENT_STATUS } from '@/infrastructure/shipping/constants/ghn-shipment.constant';
import {
  SHIPMENT_STATE,
  UNSAFE_CARRIER_REVIEW_REASONS,
} from '@/modules/shipment/constants/shipment.constant';
import type { Shipment } from '@/modules/shipment/entities/shipment.entity';

import {
  ORDER_CANCEL_STATE,
  ORDER_POLICY,
  ORDER_STATUS,
} from './constants/order.constant';
import { Order, OrderDeliveryVerification } from './entities';
import type { OrderState, VerifyDeliveryInput } from './schemas/order.schema';

export const DELIVERY_VERIFICATION_STATES: readonly OrderState[] = [
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.COMPLETED,
];

export function requiresFulfillmentReview(order: Order, shipment: Shipment) {
  const delivered =
    DELIVERY_VERIFICATION_STATES.includes(order.status) &&
    Boolean(order.deliveryObservedAt) &&
    shipment.providerStatus === GHN_SHIPMENT_STATUS.DELIVERED;
  const cancellationUnresolved = Boolean(
    order.cancelState && order.cancelState !== ORDER_CANCEL_STATE.CLOSED,
  );
  const unsafeCarrierData = Boolean(
    shipment.reviewReason &&
    UNSAFE_CARRIER_REVIEW_REASONS.includes(shipment.reviewReason),
  );
  return (
    !delivered ||
    shipment.state === SHIPMENT_STATE.CANCELLED ||
    Boolean(shipment.returnRequestedAt || order.carrierReturnedAt) ||
    cancellationUnresolved ||
    order.handoverReviewRequired ||
    unsafeCarrierData
  );
}

export function matchesObservedDelivery(
  order: Order,
  deliveredAt: Date,
  now: Date,
) {
  return (
    Number.isFinite(deliveredAt.getTime()) &&
    deliveredAt >= order.createdAt &&
    deliveredAt <= now &&
    Boolean(order.deliveryObservedAt && deliveredAt <= order.deliveryObservedAt)
  );
}

export async function recordDeliveryVerification(
  manager: EntityManager,
  order: Order,
  deliveredAt: Date,
  actorId: string | null,
  proof: Pick<VerifyDeliveryInput, 'reason' | 'evidence'>,
) {
  const disputeDeadlineAt = new Date(
    deliveredAt.getTime() + ORDER_POLICY.DISPUTE_WINDOW_MS,
  );
  await manager.save(
    OrderDeliveryVerification,
    manager.create(OrderDeliveryVerification, {
      orderId: order.id,
      actorId,
      deliveredAt,
      disputeDeadlineAt,
      reason: proof.reason,
      evidence: proof.evidence,
    }),
  );
  order.deliveryVerifiedAt = deliveredAt;
  order.disputeDeadlineAt = disputeDeadlineAt;
  await manager.save(Order, order);
}
