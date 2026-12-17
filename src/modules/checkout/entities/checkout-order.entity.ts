import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import {
  bigintTransformer,
  nullableBigintTransformer,
} from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { Shop } from '@/modules/shop/entities';

import type { CheckoutAddress, CheckoutItem } from '../schemas/checkout.schema';
import { Checkout } from './checkout.entity';

@Entity('checkout_orders')
@Index('IDX_checkout_orders_checkout', ['checkoutId'])
export class CheckoutOrder extends BaseEntity {
  @Column('uuid')
  checkoutId: string;

  @ManyToOne(() => Checkout, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'checkoutId' })
  checkout: Checkout;

  @Index()
  @Column('uuid')
  shopId: string;

  @ManyToOne(() => Shop, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'shopId' })
  shop: Shop;

  @Column('jsonb')
  address: CheckoutAddress;

  @Column('jsonb')
  items: CheckoutItem[];

  @Column('bigint', { transformer: bigintTransformer })
  subtotal: number;

  @Column({
    type: 'bigint',
    nullable: true,
    transformer: nullableBigintTransformer,
  })
  shippingFee: number | null;
}
