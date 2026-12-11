import { EntityManager } from 'typeorm';

import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import {
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
} from '@/modules/order/constants/order.constant';
import { Order } from '@/modules/order/entities';

import { PAYMENT_ATTEMPT_STATE } from './constants/payment.constant';
import { PaymentAttempt } from './entities';
import type { PaymentOrderSnapshot } from './schemas/payment.schema';

function matchesCapturedPayment(
  payment: PaymentAttempt,
  checkout: Checkout | null,
  order: Order,
): boolean {
  const total = payment.orders.reduce(
    (sum, row) =>
      sum + row.subtotal + row.shippingFee - (row.coinDiscount ?? 0),
    0,
  );
  if (
    payment.state !== PAYMENT_ATTEMPT_STATE.PAID ||
    !payment.providerTransId ||
    !payment.paidAt
  ) {
    return false;
  }
  if (
    payment.capturedAmount !== payment.amount ||
    !Number.isSafeInteger(payment.amount) ||
    payment.amount <= 0 ||
    payment.amount !== total
  ) {
    return false;
  }
  return (
    payment.buyerId === order.buyerId &&
    payment.checkoutId === order.checkoutId &&
    checkout?.status === CHECKOUT_STATUS.COMPLETED &&
    checkout.buyerId === order.buyerId &&
    (!order.deliveryObservedAt || payment.paidAt <= order.deliveryObservedAt)
  );
}

function matchesOrderSnapshot(
  snapshot: PaymentOrderSnapshot | undefined,
  order: Order,
): boolean {
  if (!snapshot) return false;
  const expectedTotal =
    order.subtotal + order.shippingFee - (order.coinDiscount ?? 0);
  return (
    order.commissionBasisPoints ===
      ORDER_POLICY.DEFAULT_COMMISSION_BASIS_POINTS &&
    snapshot.shopId === order.shopId &&
    snapshot.subtotal === order.subtotal &&
    snapshot.shippingFee === order.shippingFee &&
    (snapshot.coinDiscount ?? 0) === (order.coinDiscount ?? 0) &&
    order.total === expectedTotal
  );
}

/** Persisted provider capture and immutable order snapshots authorize money, never order fields alone. */
export async function verifiedPayosCapture(
  manager: EntityManager,
  order: Order,
) {
  if (order.paymentMethod !== ORDER_PAYMENT_METHOD.PAYOS || !order.paymentId)
    return null;
  const payment = await manager.findOneBy(PaymentAttempt, {
    id: order.paymentId,
  });
  if (!payment) return null;
  const checkout = await manager.findOneBy(Checkout, {
    id: payment.checkoutId,
  });
  if (!matchesCapturedPayment(payment, checkout, order)) return null;
  const snapshot = payment.orders.find(
    (row) => row.checkoutOrderId === order.checkoutOrderId,
  );
  return matchesOrderSnapshot(snapshot, order) ? payment : null;
}
