import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import type {
  CheckoutAddress,
  CheckoutItem,
} from '@/modules/checkout/schemas/checkout.schema';
import { PaymentAttempt } from '@/modules/payment/entities';
import { WalletTransaction } from '@/modules/wallet/entities';

import {
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
} from '../constants/order.constant';
import type {
  OrderCancellationReason,
  OrderCancelState,
  OrderPaymentMethod,
  OrderState,
} from '../schemas/order.schema';

@Entity('orders')
@Index(['checkoutOrderId'], { unique: true })
@Index('UQ_orders_orderCode', ['orderCode'], { unique: true })
@Index(['buyerId', 'createdAt'])
@Index(['shopId', 'status', 'createdAt'])
@Index(['status', 'sellerConfirmBy'])
@Index(['status', 'id'])
export class Order extends BaseEntity {
  @Column({
    type: 'varchar',
    length: 13,
    default: () =>
      "('RW-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)))",
  })
  orderCode: string;

  @Column({ type: 'bigint', default: 0, transformer: bigintTransformer })
  coinDiscount: number;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  walletDebitId: string | null;

  @ManyToOne(() => WalletTransaction, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'walletDebitId' })
  walletDebit: WalletTransaction | null;

  @Column({ type: 'timestamptz', nullable: true })
  receiptConfirmedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  deliveryVerifiedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  disputeDeadlineAt: Date | null;

  @Column('uuid')
  checkoutOrderId: string;

  @Index()
  @Column({ type: 'uuid', nullable: true })
  paymentId: string | null;

  @ManyToOne(() => PaymentAttempt, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'paymentId' })
  payment: PaymentAttempt | null;

  @Index('IDX_orders_checkout')
  @Column({ type: 'uuid', nullable: true })
  checkoutId: string | null;

  @Column({ type: 'varchar', length: 10, default: ORDER_PAYMENT_METHOD.PAYOS })
  paymentMethod: OrderPaymentMethod;

  @Column({ type: 'timestamptz', nullable: true })
  handoverBy: Date | null;

  @Column({ default: false })
  handoverReviewRequired: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  deliveryObservedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  carrierReturnedAt: Date | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  cancelState: OrderCancelState | null;

  @Column({ type: 'timestamptz', nullable: true })
  cancelRequestedAt: Date | null;

  @Column('uuid')
  buyerId: string;

  @Column('uuid')
  shopId: string;

  @Column({ length: 255 })
  shopName: string;

  @Column({ type: 'varchar', length: 24 })
  status: OrderState;

  @Column('bigint', { transformer: bigintTransformer })
  subtotal: number;

  @Column('bigint', { transformer: bigintTransformer })
  shippingFee: number;

  @Column('bigint', { transformer: bigintTransformer })
  total: number;

  @Column('jsonb')
  address: CheckoutAddress;

  @Column('jsonb')
  items: CheckoutItem[];

  @Column({
    type: 'integer',
    default: ORDER_POLICY.DEFAULT_COMMISSION_BASIS_POINTS,
  })
  commissionBasisPoints: number;

  @Column('timestamptz')
  sellerConfirmBy: Date;

  @Column({ type: 'timestamptz', nullable: true })
  acceptedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  cancelledAt: Date | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  cancellationReason: OrderCancellationReason | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  cancellationNote: string | null;

  @Column({ type: 'jsonb', default: [] })
  stockReleaseReviewIds: string[];

  @Column({ type: 'timestamptz', nullable: true })
  expiryRetryAt: Date | null;
}
