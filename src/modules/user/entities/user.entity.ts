import { Column, Entity, Index } from 'typeorm';

import { BaseEntity } from '@/common/entities';
import { AuthProvider } from '@/modules/auth/enums';

import { UserRole, UserStatus } from '../enums';

@Entity('users')
@Index('UQ_users_email', ['email'], { unique: true })
@Index(['provider', 'providerAccountId'], { unique: true })
export class User extends BaseEntity {
  @Column()
  email: string;

  @Column({ type: 'varchar', nullable: true, select: false })
  password: string | null;

  @Column()
  fullName: string;

  @Column({ type: 'enum', enum: AuthProvider })
  provider: AuthProvider;

  @Column({ type: 'varchar', nullable: true })
  providerAccountId: string | null;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ type: 'enum', enum: UserStatus, default: UserStatus.INACTIVE })
  status: UserStatus;
}
