import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';

import { bigintTransformer } from '@/common/constants/money.constant';
import { BaseEntity } from '@/common/entities';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import type { PaymentOrderSnapshot } from '@/modules/payment/schemas/payment.schema';
import { User } from '@/modules/user/entities';

@Entity('wallet_debits')
@Index(['checkoutId'], { unique: true })
@Check('CHK_wallet_debit_amount', '"amount" > 0')
export class WalletDebit extends BaseEntity {
  @Index()
  @Column('uuid')
  buyerId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'buyerId' })
  buyer: User;

  @Column('uuid')
  checkoutId: string;

  @ManyToOne(() => Checkout, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'checkoutId' })
  checkout: Checkout;

  @Column('bigint', { transformer: bigintTransformer })
  amount: number;

  @Column('jsonb', { default: () => "'[]'::jsonb" })
  orders: PaymentOrderSnapshot[];
}
