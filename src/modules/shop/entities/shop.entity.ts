import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  type Relation,
} from 'typeorm';

import { BaseEntity } from '@/common/entities';
import { Media } from '@/modules/media/entities';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { ShopKyc } from '@/modules/shop-kyc/entities';

import { ShopStatus } from '../enums';
import { ShopMember } from './shop-member.entity';

@Entity('shops')
export class Shop extends BaseEntity {
  @Column({ length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  description: string | null;

  @Column({ type: 'uuid' })
  logoMediaId: string;

  @ManyToOne(() => Media, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'logoMediaId' })
  logoMedia?: Media;

  @Column({ type: 'enum', enum: ShopStatus, default: ShopStatus.ACTIVE })
  status: ShopStatus;

  @OneToOne(() => PickupLocation, (pickupLocation) => pickupLocation.shop)
  pickupLocation?: Relation<PickupLocation> | null;

  @OneToMany(() => ShopMember, (member) => member.shop)
  members: ShopMember[];

  @OneToOne(() => ShopKyc, (kyc) => kyc.shop)
  kyc?: Relation<ShopKyc> | null;
}
