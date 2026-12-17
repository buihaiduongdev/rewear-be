import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { Order } from '@/modules/order/entities';
import { Shop } from '@/modules/shop/entities';

import type { ShopLedgerEntryType } from '../schemas/shop-finance.schema';

@Entity('shop_ledger_entries')
@Index(['orderId', 'type'], { unique: true })
@Index(['collectionId'], { unique: true })
@Index(['shopId', 'createdAt'])
@Check('CHK_shop_ledger_nonnegative', '"amount" >= 0')
export class ShopLedgerEntry extends BaseEntity {
  @Column('uuid')
  shopId: string;

  @ManyToOne(() => Shop, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'shopId' })
  shop: Shop;

  @Column('uuid')
  orderId: string;

  @ManyToOne(() => Order, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column({ type: 'uuid', nullable: true })
  collectionId: string | null;

  @Column({ type: 'varchar', length: 32 })
  type: ShopLedgerEntryType;

  @Column('bigint', { transformer: bigintTransformer })
  amount: number;

  @Column({ type: 'uuid', nullable: true })
  actorId: string | null;
}
