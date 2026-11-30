import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from '@/common/entities';
import { User } from '@/modules/user/entities';

@Entity('user_addresses')
@Index('IDX_user_addresses_user_id', ['userId'])
@Index('UQ_user_addresses_default_per_user', ['userId'], {
  unique: true,
  where: '"isDefault" = true',
})
export class UserAddress extends BaseEntity {
  @Column('uuid')
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ length: 100 })
  recipientName: string;

  @Column({ length: 16 })
  phone: string;

  @Column({ length: 255 })
  addressLine: string;

  @Column({ type: 'integer' })
  provinceId: number;

  @Column({ length: 100 })
  provinceName: string;

  @Column({ type: 'integer' })
  districtId: number;

  @Column({ length: 100 })
  districtName: string;

  @Column({ length: 20 })
  wardCode: string;

  @Column({ length: 100 })
  wardName: string;

  @Column({ default: false })
  isDefault: boolean;
}
