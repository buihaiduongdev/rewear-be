import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { Media } from '@/modules/media/entities';
import { Order } from '@/modules/order/entities';

@Entity('cod_receipts')
@Index('UQ_cod_receipts_order_reference', ['orderId', 'bankReference'], {
  unique: true,
})
@Check('CHK_cod_receipts_amounts', '"cashAmount" > 0 AND "feeDeducted" >= 0')
export class CodReceipt extends BaseEntity {
  @Column('uuid')
  orderId: string;

  @ManyToOne(() => Order, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column('uuid')
  actorId: string;

  @Column('bigint', { transformer: bigintTransformer })
  cashAmount: number;

  @Column('bigint', { transformer: bigintTransformer })
  feeDeducted: number;

  @Column({ length: 200 })
  bankReference: string;

  @Column('text')
  evidence: string;

  @Column({ type: 'uuid', nullable: true })
  evidenceMediaId: string | null;

  @ManyToOne(() => Media, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({
    name: 'evidenceMediaId',
    foreignKeyConstraintName: 'FK_cod_receipts_evidence_media',
  })
  evidenceMedia: Media | null;
}
