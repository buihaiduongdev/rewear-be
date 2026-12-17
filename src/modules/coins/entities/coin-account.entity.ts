import { Check, Column, Entity, Index } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';

@Entity('coin_accounts')
@Index(['userId'], { unique: true })
@Check('CHK_coin_account_nonnegative', '"balance" >= 0')
export class CoinAccount extends BaseEntity {
  @Column('uuid')
  userId: string;

  @Column('bigint', { default: 0, transformer: bigintTransformer })
  balance: number;
}
