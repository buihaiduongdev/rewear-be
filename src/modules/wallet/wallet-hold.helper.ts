import { ConflictException } from '@nestjs/common';

import { EntityManager } from 'typeorm';

import { WALLET_HOLD_STATE } from './constants/wallet.constant';
import { WalletAccount, WalletCheckoutHold } from './entities';

export async function releaseWalletHold(
  manager: EntityManager,
  hold: WalletCheckoutHold,
  now: Date,
  state: typeof WALLET_HOLD_STATE.RELEASED | typeof WALLET_HOLD_STATE.EXPIRED,
) {
  if (hold.state !== WALLET_HOLD_STATE.HELD) return;
  const account = await manager.findOneOrFail(WalletAccount, {
    where: { userId: hold.buyerId },
    lock: { mode: 'pessimistic_write' },
  });
  if (account.heldBalance < hold.amount)
    throw new ConflictException('Wallet held balance requires reconciliation');
  account.heldBalance -= hold.amount;
  account.balance += hold.amount;
  await manager.save(account);
  hold.state = state;
  hold.releasedAt = now;
  await manager.save(hold);
}
