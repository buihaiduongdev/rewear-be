import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { Order } from '@/modules/order/entities';
import { User } from '@/modules/user/entities';

import { WALLET_CREDIT_REASON } from '../constants/wallet.constant';
import type { WalletCreditReason } from '../schemas/wallet.schema';

@Entity('wallet_credits')
@Index(['orderId'], { unique: true })
@Index(['paymentId'], { unique: true })
@Index(['userId', 'createdAt'])
@Check('CHK_wallet_credit_positive', '"amount" > 0')
@Check('CHK_wallet_credit_coin_nonnegative', '"coinAmount" >= 0')
export class WalletCredit extends BaseEntity {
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

  @Column('bigint', { transformer: bigintTransformer })
  amount: number;

  @Column('bigint', { default: 0, transformer: bigintTransformer })
  coinAmount: number;

  @Column({
    type: 'varchar',
    length: 32,
    default: WALLET_CREDIT_REASON.ORDER_CANCELLED,
  })
  reason: WalletCreditReason;
}
