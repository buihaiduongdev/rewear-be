import { EntityManager } from 'typeorm';

import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import {
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
} from '@/modules/order/constants/order.constant';
import { Order } from '@/modules/order/entities';
import type { PaymentOrderSnapshot } from '@/modules/payment/schemas/payment.schema';

import { WALLET_TRANSACTION_TYPE } from './constants/wallet.constant';
import { WalletTransaction } from './entities';

function matchesWalletDebit(
  debit: WalletTransaction,
  checkout: Checkout | null,
  order: Order,
): boolean {
  const total = debit.orders.reduce(
    (sum, row) =>
      sum + row.subtotal + row.shippingFee - (row.coinDiscount ?? 0),
    0,
  );
  if (
    debit.type !== WALLET_TRANSACTION_TYPE.DEBIT ||
    debit.userId !== order.buyerId ||
    debit.checkoutId !== order.checkoutId ||
    debit.amount <= 0 ||
    debit.amount !== total
  ) {
    return false;
  }
  return (
    checkout?.status === CHECKOUT_STATUS.COMPLETED &&
    checkout.buyerId === order.buyerId &&
    (!order.deliveryObservedAt || debit.createdAt <= order.deliveryObservedAt)
  );
}

function matchesWalletSnapshot(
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

export async function verifiedWalletCapture(
  manager: EntityManager,
  order: Order,
) {
  if (
    order.paymentMethod !== ORDER_PAYMENT_METHOD.WALLET ||
    !order.walletDebitId
  )
    return null;
  const debit = await manager.findOneBy(WalletTransaction, {
    id: order.walletDebitId,
    type: WALLET_TRANSACTION_TYPE.DEBIT,
  });
  if (!debit || !debit.checkoutId) return null;
  const checkout = await manager.findOneBy(Checkout, {
    id: debit.checkoutId,
  });
  if (!matchesWalletDebit(debit, checkout, order)) return null;
  const snapshot = debit.orders.find(
    (row) => row.checkoutOrderId === order.checkoutOrderId,
  );
  return matchesWalletSnapshot(snapshot, order) ? debit : null;
}
