import { ConflictException, Injectable } from '@nestjs/common';

import { DataSource, EntityManager, In } from 'typeorm';

import {
  MAX_VND_AMOUNT,
  MONEY_CURRENCY,
} from '@/common/constants/money.constant';
import {
  restoreSpentCoins,
  verifiedOrderCoinDebit,
} from '@/modules/coins/coin.service';
import { DisputeRefundCredit } from '@/modules/dispute/entities/dispute-refund-credit.entity';
import { ORDER_PAYMENT_METHOD } from '@/modules/order/constants/order.constant';
import { Order } from '@/modules/order/entities';
import { verifiedPayosCapture } from '@/modules/payment/payment-capture.helper';

import {
  WALLET_CREDIT_REASON,
  WALLET_TRANSACTION_TYPE,
} from './constants/wallet.constant';
import { WalletAccount, WalletTransaction } from './entities';
import {
  orderRefundSchema,
  walletBalanceSchema,
  type WalletQueryInput,
} from './schemas/wallet.schema';
import { verifiedWalletCapture } from './wallet-capture.helper';

function assertCancellationCreditMatches(
  credit: WalletTransaction,
  order: Order,
) {
  const coinAmount = order.coinDiscount ?? 0;
  const matchesCashAndCoins =
    credit.amount === order.total && credit.coinAmount === coinAmount;
  const matchesLegacyGrossCredit =
    credit.amount === order.total + coinAmount && !credit.coinAmount;
  if (
    credit.userId !== order.buyerId ||
    credit.reason !== WALLET_CREDIT_REASON.ORDER_CANCELLED ||
    (!matchesCashAndCoins && !matchesLegacyGrossCredit)
  )
    throw new ConflictException('Refund ledger requires reconciliation');
}

@Injectable()
export class WalletService {
  constructor(private readonly db: DataSource) {}

  private async lockOrCreateAccount(
    manager: EntityManager,
    userId: string,
  ): Promise<WalletAccount> {
    const txActive = Boolean(manager.queryRunner?.isTransactionActive);
    if (txActive) {
      await manager
        .createQueryBuilder()
        .insert()
        .into(WalletAccount)
        .values({ userId })
        .orIgnore()
        .execute();
      return manager.findOneOrFail(WalletAccount, {
        where: { userId },
        lock: { mode: 'pessimistic_write' },
      });
    }
    const existing = await manager.findOneBy(WalletAccount, { userId });
    return (
      existing ??
      manager.create(WalletAccount, {
        userId,
        balance: 0,
      })
    );
  }

  async creditCancellation(manager: EntityManager, order: Order) {
    if (!orderRefundSchema.safeParse(order).success)
      throw new ConflictException('Invalid order refund amount');
    const refundAmount = order.total;
    const coinAmount = order.coinDiscount ?? 0;
    if (refundAmount === 0) return null;
    if (await manager.existsBy(DisputeRefundCredit, { orderId: order.id }))
      throw new ConflictException(
        'Order already has a dispute refund; cancellation needs reconciliation',
      );
    const capture =
      order.paymentMethod === ORDER_PAYMENT_METHOD.WALLET
        ? await verifiedWalletCapture(manager, order)
        : null;
    const gatewayPayment =
      order.paymentMethod === ORDER_PAYMENT_METHOD.PAYOS
        ? await verifiedPayosCapture(manager, order)
        : null;
    if (!gatewayPayment && !capture)
      throw new ConflictException(
        'Cancellation payment source requires reconciliation',
      );
    if (!(await verifiedOrderCoinDebit(manager, order)))
      throw new ConflictException(
        'Cancellation coin source requires reconciliation',
      );
    const account = await this.lockOrCreateAccount(manager, order.buyerId);
    const existing = await manager.findOneBy(WalletTransaction, {
      orderId: order.id,
      type: WALLET_TRANSACTION_TYPE.CREDIT,
    });
    if (existing) {
      assertCancellationCreditMatches(existing, order);
      return existing;
    }
    const balance = account.balance + refundAmount;
    if (!walletBalanceSchema.safeParse(balance).success)
      throw new ConflictException('Wallet balance requires reconciliation');
    const credit = await manager.save(
      WalletTransaction,
      manager.create(WalletTransaction, {
        type: WALLET_TRANSACTION_TYPE.CREDIT,
        userId: order.buyerId,
        orderId: order.id,
        paymentId: null,
        checkoutId: null,
        amount: refundAmount,
        coinAmount,
        reason: WALLET_CREDIT_REASON.ORDER_CANCELLED,
      }),
    );
    account.balance = balance;
    await manager.save(account);
    await restoreSpentCoins(manager, order.buyerId, coinAmount, order.id);
    return credit;
  }

  async creditLatePaymentRefund(
    manager: EntityManager,
    input: {
      userId: string;
      paymentId: string;
      amount: number;
    },
  ) {
    if (
      !Number.isSafeInteger(input.amount) ||
      input.amount <= 0 ||
      input.amount > MAX_VND_AMOUNT
    ) {
      throw new ConflictException('Invalid late payment refund amount');
    }
    const account = await this.lockOrCreateAccount(manager, input.userId);
    const existing = await manager.findOneBy(WalletTransaction, {
      paymentId: input.paymentId,
      type: WALLET_TRANSACTION_TYPE.CREDIT,
    });
    if (existing) {
      if (
        existing.userId !== input.userId ||
        existing.amount !== input.amount
      ) {
        throw new ConflictException('Refund ledger requires reconciliation');
      }
      return existing;
    }
    const balance = account.balance + input.amount;
    if (!walletBalanceSchema.safeParse(balance).success) {
      throw new ConflictException('Wallet balance requires reconciliation');
    }
    const credit = await manager.save(
      WalletTransaction,
      manager.create(WalletTransaction, {
        type: WALLET_TRANSACTION_TYPE.CREDIT,
        userId: input.userId,
        orderId: null,
        paymentId: input.paymentId,
        checkoutId: null,
        amount: input.amount,
        reason: WALLET_CREDIT_REASON.LATE_PAYMENT_REFUND,
      }),
    );
    account.balance = balance;
    await manager.save(account);
    return credit;
  }

  async mine(userId: string, input: WalletQueryInput) {
    const manager = this.db.manager;
    const take = input.limit ?? 100;
    const skip = input.offset ?? 0;
    const [account, credits, debits, disputeRefunds] = await Promise.all([
      manager.findOneBy(WalletAccount, { userId }),
      manager.find(WalletTransaction, {
        where: { userId, type: WALLET_TRANSACTION_TYPE.CREDIT },
        order: { createdAt: 'DESC', id: 'DESC' },
        take,
        skip,
      }),
      manager.find(WalletTransaction, {
        where: { userId, type: WALLET_TRANSACTION_TYPE.DEBIT },
        order: { createdAt: 'DESC', id: 'DESC' },
        take,
        skip,
      }),
      manager.find(DisputeRefundCredit, {
        where: { buyerId: userId },
        order: { createdAt: 'DESC', id: 'DESC' },
        take,
        skip,
      }),
    ]);
    const debitIds = debits.map((debit) => debit.id);
    const debitOrders = debitIds.length
      ? await manager.find(Order, {
          select: { id: true, orderCode: true, walletDebitId: true },
          where: { walletDebitId: In(debitIds) },
          order: { createdAt: 'ASC', id: 'ASC' },
        })
      : [];
    const orderIdsByDebitId = new Map<string, string[]>();
    const orderCodes: Record<string, string> = {};
    for (const order of debitOrders) {
      if (order.orderCode) orderCodes[order.id] = order.orderCode;
      if (!order.walletDebitId) continue;
      const list = orderIdsByDebitId.get(order.walletDebitId) ?? [];
      list.push(order.id);
      orderIdsByDebitId.set(order.walletDebitId, list);
    }
    const otherOrderIds = [
      ...new Set(
        [
          ...credits.map((credit) => credit.orderId),
          ...disputeRefunds.map((refund) => refund.orderId),
        ].filter((id): id is string => Boolean(id) && !(id! in orderCodes)),
      ),
    ];
    if (otherOrderIds.length > 0) {
      const orders = await manager.find(Order, {
        select: { id: true, orderCode: true },
        where: { id: In(otherOrderIds) },
      });
      for (const order of orders) {
        if (order.orderCode) orderCodes[order.id] = order.orderCode;
      }
    }
    return {
      balance: account?.balance ?? 0,
      disputeRefunds,
      currency: MONEY_CURRENCY.VND,
      credits,
      debits: debits.map((debit) => ({
        id: debit.id,
        checkoutId: debit.checkoutId,
        orderIds: orderIdsByDebitId.get(debit.id) ?? [],
        amount: debit.amount,
        createdAt: debit.createdAt,
      })),
      orderCodes,
    };
  }
}
