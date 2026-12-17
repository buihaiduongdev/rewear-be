import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from '@/common/entities';
import { Product } from '@/modules/product/entities';
import { User } from '@/modules/user/entities';

@Entity('cart_items')
@Index('IDX_cart_items_product', ['productId'])
@Index('UQ_cart_items_user_product', ['userId', 'productId'], { unique: true })
@Index(['userId', 'createdAt'])
export class CartItem extends BaseEntity {
  @Column('uuid')
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column('uuid')
  productId: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Product;
}
