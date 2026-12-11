import { SHIPMENT_STATUS } from '@/infrastructure/shipping/provider/ghn/constants/ghn.constant';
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
import type { Order, OrderDeliveryVerification } from './entities';
import type { OrderState } from './schemas/order.schema';

export const DELIVERY_VERIFICATION_STATES: readonly OrderState[] = [
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.COMPLETED,
];

export function requiresFulfillmentReview(
  order: Order,
  shipment: Shipment,
  _now?: Date,
): boolean {
  const isDeliveryVerified =
    DELIVERY_VERIFICATION_STATES.includes(order.status) &&
    Boolean(order.deliveryObservedAt) &&
    shipment.providerStatus === SHIPMENT_STATUS.DELIVERED;
  const isShipmentCancelled = shipment.state === SHIPMENT_STATE.CANCELLED;
  const hasReturnInProgress = Boolean(
    shipment.returnRequestedAt || order.carrierReturnedAt,
  );
  const isCancellationUnresolved = Boolean(
    order.cancelState && order.cancelState !== ORDER_CANCEL_STATE.CLOSED,
  );
  const hasUnsafeCarrierData = Boolean(
    shipment.reviewReason &&
    UNSAFE_CARRIER_REVIEW_REASONS.includes(shipment.reviewReason),
  );
  return (
    !isDeliveryVerified ||
    isShipmentCancelled ||
    hasReturnInProgress ||
    isCancellationUnresolved ||
    order.handoverReviewRequired ||
    hasUnsafeCarrierData
  );
}

export function hasVerifiedSettlementWindow(
  order: Pick<Order, 'deliveryVerifiedAt' | 'disputeDeadlineAt'>,
  verification: Pick<
    OrderDeliveryVerification,
    'deliveredAt' | 'disputeDeadlineAt'
  > | null,
): boolean {
  if (!verification) return false;
  const deliveryMatches =
    order.deliveryVerifiedAt?.getTime() === verification.deliveredAt.getTime();
  const deadlineMatches =
    order.disputeDeadlineAt?.getTime() ===
    verification.disputeDeadlineAt.getTime();
  const hasFullWindow =
    verification.disputeDeadlineAt.getTime() ===
    verification.deliveredAt.getTime() + ORDER_POLICY.DISPUTE_WINDOW_MS;
  return deliveryMatches && deadlineMatches && hasFullWindow;
}
