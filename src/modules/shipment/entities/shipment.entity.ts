import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import {
  bigintTransformer,
  nullableBigintTransformer,
} from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import type { CarrierQuoteInput } from '@/infrastructure/shipping';
import { Order } from '@/modules/order/entities';

import type { ShipmentState } from '../schemas/shipment.schema';

@Entity('shipments')
@Index(['orderId'], { unique: true })
@Index(['orderCode'], { unique: true })
@Index(['nextQueryAt'])
export class Shipment extends BaseEntity {
  @Column('uuid')
  orderId: string;

  @ManyToOne(() => Order, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column({ type: 'varchar', length: 30 })
  state: ShipmentState;

  @Column({ type: 'varchar', length: 50, nullable: true })
  orderCode: string | null;

  @Column('jsonb')
  payload: Record<string, unknown>;

  @Column('jsonb')
  input: CarrierQuoteInput & { ghnShopId?: number };

  get carrierShopId(): number | undefined {
    return this.input.carrierShopId ?? this.input.ghnShopId;
  }

  @Column('jsonb')
  quotedParcel: CarrierQuoteInput['parcel'];

  @Column('bigint', { transformer: bigintTransformer })
  codAmount: number;

  @Column({
    type: 'bigint',
    nullable: true,
    transformer: nullableBigintTransformer,
  })
  carrierFee: number | null;

  @Column({ type: 'timestamptz', nullable: true })
  nextQueryAt: Date | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  providerStatus: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  providerUpdatedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  pickedObservedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  cancelRequestedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  returnRequestedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  codCollectedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  carrierTransferredAt: Date | null;

  @Column({ type: 'text', nullable: true })
  reviewReason: string | null;

  @Column({ type: 'text', nullable: true })
  deliveryEvidence: string | null;
}
