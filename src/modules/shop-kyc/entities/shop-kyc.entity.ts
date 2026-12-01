import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { BaseEntity } from '@/common/entities';
import { Media } from '@/modules/media/entities';
import { ShopBankAccount } from '@/modules/shop-finance/entities';
import { Shop } from '@/modules/shop/entities';
import { User } from '@/modules/user/entities';

@Entity('shop_kyc')
@Index('UQ_initial_shop_kyc', ['shopId'], { unique: true })
@Index(['applicantId', 'createdAt'])
export class ShopKyc extends BaseEntity {
  @Column('uuid')
  shopId: string;

  @ManyToOne(() => Shop, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'shopId' })
  shop: Shop;

  @Column('uuid')
  applicantId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'applicantId' })
  applicant: User;

  @Column('uuid', { nullable: true })
  bankAccountId: string | null;

  @ManyToOne(() => ShopBankAccount, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'bankAccountId' })
  bankAccount: ShopBankAccount | null;

  @Column('uuid', { nullable: true })
  frontMediaId: string | null;

  @ManyToOne(() => Media, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'frontMediaId' })
  frontMedia: Media | null;

  @Column('uuid', { nullable: true })
  backMediaId: string | null;

  @ManyToOne(() => Media, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'backMediaId' })
  backMedia: Media | null;

  @Column('varchar', { length: 20, nullable: true })
  documentNumber: string | null;

  @Column('timestamptz', { nullable: true })
  submittedAt: Date | null;

  @Column('uuid', { nullable: true })
  reviewedById: string | null;

  @Column('timestamptz', { nullable: true })
  reviewedAt: Date | null;

  @Column('text', { nullable: true })
  reason: string | null;
}
