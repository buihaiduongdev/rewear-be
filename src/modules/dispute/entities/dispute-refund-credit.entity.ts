import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';

import { DisputeDecision } from './dispute-decision.entity';

@Entity('dispute_refund_credits')
@Index(['decisionId'], { unique: true })
@Index(['orderId'])
@Index(['shopId'])
@Check(
  'CHK_dispute_refund_credit_money',
  '"amount" >= 0 AND "commissionReversed" >= 0 AND "sellerDebit" >= 0 AND "amount" = "commissionReversed" + "sellerDebit"',
)
@Check(
  'CHK_dispute_refund_coin_amount',
  '"coinAmount" >= 0 AND "coinAmount" <= "amount"',
)
export class DisputeRefundCredit extends BaseEntity {
  @Column('uuid')
  decisionId: string;

  @ManyToOne(() => DisputeDecision, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'decisionId' })
  decision: DisputeDecision;

  @Column('uuid')
  orderId: string;

  @Column('uuid')
  buyerId: string;

  @Column('uuid')
  shopId: string;

  @Column('bigint', { transformer: bigintTransformer })
  amount: number;

  @Column('bigint', { default: 0, transformer: bigintTransformer })
  coinAmount: number;

  @Column('bigint', { transformer: bigintTransformer })
  commissionReversed: number;

  @Column('bigint', { transformer: bigintTransformer })
  sellerDebit: number;
}
