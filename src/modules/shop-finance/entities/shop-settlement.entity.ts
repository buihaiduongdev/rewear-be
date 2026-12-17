import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { Order } from '@/modules/order/entities';
import { Shop } from '@/modules/shop/entities';

import { ShopLedgerEntry } from './shop-ledger.entity';

@Entity('shop_settlements')
@Index(['orderId'], { unique: true })
@Index(['creditId'], { unique: true })
@Index(['shopId', 'createdAt'])
@Check('CHK_shop_settlement_nonnegative', '"amount" >= 0')
export class ShopSettlement extends BaseEntity {
  @Column('uuid')
  orderId: string;

  @ManyToOne(() => Order, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'orderId' })
  order: Order;

  @Column('uuid')
  shopId: string;

  @ManyToOne(() => Shop, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'shopId' })
  shop: Shop;

  @Column('uuid')
  creditId: string;

  @ManyToOne(() => ShopLedgerEntry, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'creditId' })
  credit: ShopLedgerEntry;

  @Column('bigint', { transformer: bigintTransformer })
  amount: number;

  @Column({ type: 'bigint', default: 0, transformer: bigintTransformer })
  refundDebit: number;
}
