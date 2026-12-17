import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
} from 'typeorm';

import { nullableBigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import type { ShippingPackage } from '@/common/schemas/shipping-package.schema';
import { Category } from '@/modules/category/entities';
import type { ProductMedia } from '@/modules/media/entities';
import type { ProductModeration } from '@/modules/moderation/entities';
import { Shop } from '@/modules/shop/entities';

import { ProductCondition, ProductStatus } from '../enums';

@Entity('products')
@Index('IDX_products_status_category_published', [
  'status',
  'categoryId',
  'publishedAt',
])
@Index('IDX_products_shop_status', ['shopId', 'status'])
export class Product extends BaseEntity {
  @Column('uuid')
  categoryId: string;

  @ManyToOne(() => Category, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'categoryId' })
  category: Category;

  @Column('uuid')
  shopId: string;

  @ManyToOne(() => Shop, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'shopId' })
  shop: Shop;

  @Column({ type: 'varchar', length: 150, nullable: true })
  title: string | null;

  @Column({ type: 'varchar', length: 5000, nullable: true })
  description: string | null;

  @Column({ type: 'enum', enum: ProductCondition, nullable: true })
  condition: ProductCondition | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  size: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  color: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  brand: string | null;

  @Column({
    type: 'bigint',
    nullable: true,
    transformer: nullableBigintTransformer,
  })
  @Check('CHK_products_price_non_negative', '"price" >= 0')
  price: number | null;

  @Column({ type: 'jsonb', nullable: true })
  shippingPackage: ShippingPackage | null;

  @Column({ type: 'jsonb', default: {} })
  measurements: Record<string, number>;

  @Column({ type: 'varchar', length: 2000, nullable: true })
  repairs: string | null;

  @Column({ type: 'jsonb', default: [] })
  defects: { description: string; mediaIds: string[] }[];

  @Column({ type: 'enum', enum: ProductStatus, default: ProductStatus.DRAFT })
  status: ProductStatus;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @Index('IDX_products_reservation')
  @Column({ type: 'uuid', nullable: true })
  reservationId: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  heldUntil: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  soldAt: Date | null;

  @Index('IDX_products_sold_order')
  @Column({ type: 'uuid', nullable: true })
  soldOrderId: string | null;

  @Index('IDX_products_reserved_order')
  @Column({ type: 'uuid', nullable: true })
  reservedOrderId: string | null;

  @OneToOne('ProductModeration', 'product')
  moderation?: ProductModeration | null;

  @OneToMany('ProductMedia', 'product')
  media?: ProductMedia[];
}
