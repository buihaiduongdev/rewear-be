import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from '@/common/entities';
import { Shop } from '@/modules/shop/entities';
import { User } from '@/modules/user/entities';

@Entity('shop_invitations')
@Index('UQ_shop_invitation_shop_user', ['shopId', 'userId'], { unique: true })
export class ShopInvitation extends BaseEntity {
  @Column('uuid')
  shopId: string;

  @ManyToOne(() => Shop, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shopId' })
  shop: Shop;

  @Column('uuid')
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column('uuid', { array: true, default: '{}' })
  roleIds: string[];

  @Column({ type: 'timestamptz' })
  expiresAt: Date;
}
