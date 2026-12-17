import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import { Order } from '@/modules/order/entities';
import type { PaymentOrderSnapshot } from '@/modules/payment/schemas/payment.schema';
import { User } from '@/modules/user/entities';

import {
  WALLET_TRANSACTION_TYPE,
  type WalletTransactionType,
} from '../constants/wallet.constant';
import type { WalletCreditReason } from '../schemas/wallet.schema';

@Entity('wallet_transactions')
@Index('UQ_wallet_tx_credit_order', ['orderId'], {
  unique: true,
  where: `"type" = '${WALLET_TRANSACTION_TYPE.CREDIT}' AND "orderId" IS NOT NULL`,
})
@Index('UQ_wallet_tx_credit_payment', ['paymentId'], {
  unique: true,
  where: `"type" = '${WALLET_TRANSACTION_TYPE.CREDIT}' AND "paymentId" IS NOT NULL`,
})
@Index('UQ_wallet_tx_debit_checkout', ['checkoutId'], {
  unique: true,
  where: `"type" = '${WALLET_TRANSACTION_TYPE.DEBIT}' AND "checkoutId" IS NOT NULL`,
})
@Index(['userId', 'type', 'createdAt'])
@Check('CHK_wallet_tx_positive', '"amount" > 0')
@Check('CHK_wallet_tx_coin_nonnegative', '"coinAmount" >= 0')
export class WalletTransaction extends BaseEntity {
  @Column({ type: 'varchar', length: 16 })
  type: WalletTransactionType;

  @Column('uuid')
  userId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column('uuid', { nullable: true })
  orderId: string | null;

  @ManyToOne(() => Order, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'orderId' })
  order: Order | null;

  @Column('uuid', { nullable: true })
  paymentId: string | null;

  @Column('uuid', { nullable: true })
  checkoutId: string | null;

  @ManyToOne(() => Checkout, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'checkoutId' })
  checkout: Checkout | null;

  @Column('bigint', { transformer: bigintTransformer })
  amount: number;

  @Column('bigint', { default: 0, transformer: bigintTransformer })
  coinAmount: number;

  @Column({ type: 'varchar', length: 32, nullable: true })
  reason: WalletCreditReason | null;

  @Column('jsonb', { default: () => "'[]'::jsonb" })
  orders: PaymentOrderSnapshot[];
}
