import { ConflictException, Injectable } from '@nestjs/common';

import { DataSource, EntityManager, In } from 'typeorm';

import { MAX_VND_AMOUNT } from '@/common/constants/money.constant';
import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import { CoinService } from '@/modules/coins/coin.service';
import { OutboxService } from '@/modules/event/outbox.service';
import {
  assertActiveCheckoutShops,
  clearCheckoutCartItems,
  createOrdersFromSnapshots,
} from '@/modules/order/checkout-order-creation.helper';
import { ORDER_PAYMENT_METHOD } from '@/modules/order/constants/order.constant';
import { assertOrderPlacementLimits } from '@/modules/order/order-placement-limits';
import { PAYMENT_ATTEMPT_STATE } from '@/modules/payment/constants/payment.constant';
import { PaymentAttempt } from '@/modules/payment/entities';
import { PaymentPricing } from '@/modules/payment/payment.pricing';
import type { PaymentOrderSnapshot } from '@/modules/payment/schemas/payment.schema';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { User } from '@/modules/user/entities';

import { WALLET_TRANSACTION_TYPE } from './constants/wallet.constant';
import { WalletAccount, WalletTransaction } from './entities';
import {
  walletBalanceSchema,
  type WalletCheckoutInput,
} from './schemas/wallet.schema';

export function walletCheckoutTotal(
  orders: { subtotal: number; shippingFee: number; coinDiscount?: number }[],
  expected: number,
) {
  const total = orders.reduce(
    (sum, row) =>
      sum + row.subtotal + row.shippingFee - (row.coinDiscount ?? 0),
    0,
  );
  if (
    !orders.length ||
    !Number.isSafeInteger(total) ||
    total <= 0 ||
    total > MAX_VND_AMOUNT ||
    total !== expected
  )
    throw new ConflictException(
      'Wallet total changed; review the shipping quote',
    );
  return total;
}

@Injectable()
export class WalletCheckoutService {
  constructor(
    private readonly db: DataSource,
    private readonly paymentPricing: PaymentPricing,
    private readonly outboxService: OutboxService,
    private readonly coinService: CoinService,
  ) {}

  async pay(buyerId: string, checkoutId: string, input: WalletCheckoutInput) {
    const quote = await this.paymentPricing.quote(buyerId, checkoutId);
    const debit = await this.db.transaction(async (manager) => {
      const now = new Date();
      await manager.findOne(User, {
        where: { id: buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const checkout = await manager.findOneOrFail(Checkout, {
        where: { id: checkoutId, buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const existing = await manager.findOneBy(WalletTransaction, {
        checkoutId,
        type: WALLET_TRANSACTION_TYPE.DEBIT,
      });
      if (existing) return existing;

      if (
        checkout.status !== CHECKOUT_STATUS.HELD ||
        !checkout.expiresAt ||
        checkout.expiresAt <= now
      ) {
        throw new ConflictException('An active checkout is required');
      }
      const attempts = await manager.find(PaymentAttempt, {
        where: { checkoutId },
      });
      if (
        attempts.some(
          (row) =>
            row.state !== PAYMENT_ATTEMPT_STATE.FAILED &&
            row.state !== PAYMENT_ATTEMPT_STATE.REFUNDED,
        )
      ) {
        throw new ConflictException(
          'Resolve external payment before choosing wallet',
        );
      }

      const orders = await this.paymentPricing.snapshot(
        manager,
        checkout,
        quote,
      );
      const amount = walletCheckoutTotal(orders, input.expectedTotal);
      await assertOrderPlacementLimits(
        manager,
        buyerId,
        ORDER_PAYMENT_METHOD.WALLET,
        orders.length,
        now,
      );
      const stockCheckedAt = await this.validateStock(
        manager,
        checkout,
        orders,
      );
      if (!checkout.expiresAt || checkout.expiresAt <= stockCheckedAt) {
        throw new ConflictException('Checkout expired during stock validation');
      }

      const account = await manager.findOne(WalletAccount, {
        where: { userId: buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!account || account.balance < amount) {
        throw new ConflictException('Insufficient verified wallet funds');
      }
      if (!walletBalanceSchema.safeParse(account.balance).success) {
        throw new ConflictException('Wallet balance requires reconciliation');
      }

      account.balance -= amount;
      await manager.save(account);

      const savedDebit = await manager.save(
        WalletTransaction,
        manager.create(WalletTransaction, {
          type: WALLET_TRANSACTION_TYPE.DEBIT,
          userId: buyerId,
          checkoutId,
          orderId: null,
          paymentId: null,
          amount,
          orders,
        }),
      );

      const createdOrders = await this.createOrders(
        manager,
        buyerId,
        checkout,
        orders,
        savedDebit,
        stockCheckedAt,
      );
      await this.coinService.consumeCheckoutCoins(
        manager,
        checkout.id,
        createdOrders,
        stockCheckedAt,
      );
      checkout.status = CHECKOUT_STATUS.COMPLETED;
      await manager.save(checkout);
      await clearCheckoutCartItems(
        manager,
        buyerId,
        orders.flatMap((row) => row.items.map((item) => item.productId)),
      );
      return savedDebit;
    });

    return {
      id: debit.id,
      checkoutId: debit.checkoutId,
      amount: debit.amount,
      paidAt: debit.createdAt,
    };
  }

  private createOrders(
    manager: EntityManager,
    buyerId: string,
    checkout: Checkout,
    orders: PaymentOrderSnapshot[],
    debit: WalletTransaction,
    now: Date,
  ) {
    return createOrdersFromSnapshots(manager, this.outboxService, {
      checkoutId: checkout.id,
      buyerId,
      paymentMethod: ORDER_PAYMENT_METHOD.WALLET,
      walletDebitId: debit.id,
      actorId: buyerId,
      snapshots: orders,
      now,
    });
  }

  private async validateStock(
    manager: EntityManager,
    checkout: Checkout,
    orders: PaymentOrderSnapshot[],
  ) {
    const ids = orders.flatMap((row) =>
      row.items.map((item) => item.productId),
    );
    const products = await manager.find(Product, {
      where: { id: In(ids) },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    if (
      !ids.length ||
      new Set(ids).size !== ids.length ||
      products.length !== ids.length ||
      products.some(
        (row) =>
          row.status !== ProductStatus.HELD ||
          row.reservationId !== checkout.id ||
          !row.heldUntil ||
          row.heldUntil.getTime() !== checkout.expiresAt?.getTime(),
      )
    ) {
      throw new ConflictException('Checkout stock is no longer reserved');
    }
    const current = new Date();
    await assertActiveCheckoutShops(manager, orders);
    return current;
  }
}
