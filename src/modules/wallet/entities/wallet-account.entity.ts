import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { MAX_SAFE_BALANCE } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { User } from '@/modules/user/entities';

@Entity('wallet_accounts')
@Check(
  'CHK_wallet_held_safe',
  `"heldBalance" >= 0 AND "balance" + "heldBalance" <= ${MAX_SAFE_BALANCE}`,
)
@Index(['userId'], { unique: true })
@Check(
  'CHK_wallet_balance_safe',
  `"balance" >= 0 AND "balance" <= ${MAX_SAFE_BALANCE}`,
)
export class WalletAccount extends BaseEntity {
  @Column('bigint', {
    default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => Number(v) },
  })
  heldBalance: number;

  @Column('uuid')
  userId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column('bigint', {
    default: 0,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number(value),
    },
  })
  balance: number;
}
