import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { Order } from '@/modules/order/entities';
import { User } from '@/modules/user/entities';

import { type CoinTransactionType } from '../constants/coin.constant';

@Entity('coin_transactions')
@Index('UQ_coin_tx_order_type', ['orderId', 'type'], {
  unique: true,
  where: '"orderId" IS NOT NULL',
})
@Index(['buyerId', 'type', 'createdAt'])
@Check('CHK_coin_tx_positive', '"amount" > 0')
export class CoinTransaction extends BaseEntity {
  @Column('uuid')
  buyerId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'buyerId' })
  buyer: User;

  @Column('uuid', { nullable: true })
  orderId: string | null;

  @ManyToOne(() => Order, { onDelete: 'RESTRICT', nullable: true })
  @JoinColumn({ name: 'orderId' })
  order: Order | null;

  @Column({ type: 'varchar', length: 16 })
  type: CoinTransactionType;

  @Column('bigint', { transformer: bigintTransformer })
  amount: number;
}
