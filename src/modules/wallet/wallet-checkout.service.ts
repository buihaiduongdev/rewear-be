import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DataSource, EntityManager, In } from 'typeorm';

import { MAX_VND_AMOUNT } from '@/common/constants/money.constant';
import { Cart, CartItem } from '@/modules/cart/entities';
import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import { CoinService } from '@/modules/coins/coin.service';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import {
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
  ORDER_STATUS,
} from '@/modules/order/constants/order.constant';
import { Order, OrderEvent } from '@/modules/order/entities';
import { PAYMENT_ATTEMPT_STATE } from '@/modules/payment/constants/payment.constant';
import { PaymentAttempt } from '@/modules/payment/entities';
import { PaymentPricing } from '@/modules/payment/payment.pricing';
import type { PaymentOrderSnapshot } from '@/modules/payment/schemas/payment.schema';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';
import { User } from '@/modules/user/entities';

import { WalletAccount, WalletDebit } from './entities';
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
      const [{ now: ts }] = await manager.query(
        'SELECT clock_timestamp() AS now',
      );
      const now = new Date(ts);
      await manager.findOne(User, {
        where: { id: buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const checkout = await manager.findOneOrFail(Checkout, {
        where: { id: checkoutId, buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const existing = await manager.findOneBy(WalletDebit, { checkoutId });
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
        WalletDebit,
        manager.create(WalletDebit, {
          buyerId,
          checkoutId,
          amount,
          orders,
        }),
      );

      await this.createOrders(
        manager,
        buyerId,
        checkout,
        orders,
        savedDebit,
        stockCheckedAt,
      );
      const createdOrders = await manager.find(Order, {
        where: { checkoutId: checkout.id },
      });
      await this.coinService.consumeCheckoutCoins(
        manager,
        checkout.id,
        createdOrders,
        stockCheckedAt,
      );
      checkout.status = CHECKOUT_STATUS.COMPLETED;
      await manager.save(checkout);

      const cart = await manager.findOneBy(Cart, { userId: buyerId });
      if (cart) {
        await manager.delete(CartItem, {
          cartId: cart.id,
          productId: In(
            orders.flatMap((row) => row.items.map((item) => item.productId)),
          ),
        });
      }
      return savedDebit;
    });

    return {
      id: debit.id,
      checkoutId: debit.checkoutId,
      amount: debit.amount,
      paidAt: debit.createdAt,
    };
  }

  private async createOrders(
    manager: EntityManager,
    buyerId: string,
    checkout: Checkout,
    orders: PaymentOrderSnapshot[],
    debit: WalletDebit,
    now: Date,
  ) {
    for (const snapshot of orders) {
      const order = await manager.save(
        Order,
        manager.create(Order, {
          ...snapshot,
          checkoutId: checkout.id,
          buyerId,
          paymentId: null,
          walletDebitId: debit.id,
          paymentMethod: ORDER_PAYMENT_METHOD.WALLET,
          status: ORDER_STATUS.PENDING,
          total:
            snapshot.subtotal +
            snapshot.shippingFee -
            (snapshot.coinDiscount ?? 0),
          commissionBasisPoints: ORDER_POLICY.DEFAULT_COMMISSION_BASIS_POINTS,
          sellerConfirmBy: new Date(
            now.getTime() + ORDER_POLICY.SELLER_CONFIRM_WINDOW_MS,
          ),
        }),
      );
      await manager.save(
        OrderEvent,
        manager.create(OrderEvent, {
          orderId: order.id,
          action: ORDER_EVENT_ACTION.PAID,
          actorId: buyerId,
          reason: null,
          createdAt: now,
        }),
      );
      await this.outboxService.record(manager, {
        eventType: EVENT_TYPES.ORDER_CREATED,
        resourceId: order.id,
        payload: {
          orderId: order.id,
          buyerId: order.buyerId,
          shopId: order.shopId,
        },
      });
      await manager.update(
        Product,
        {
          id: In(snapshot.items.map((row) => row.productId)),
          reservationId: checkout.id,
          status: ProductStatus.HELD,
        },
        {
          status: ProductStatus.SOLD,
          heldUntil: null,
          reservationId: null,
          soldOrderId: order.id,
          soldAt: now,
        },
      );
    }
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
    const [{ now }] = await manager.query('SELECT clock_timestamp() AS now');
    const current = new Date(now);
    const shopIds = [...new Set(orders.map((row) => row.shopId))].sort();
    const shops = shopIds.length
      ? await manager.find(Shop, {
          where: { id: In(shopIds), status: ShopStatus.ACTIVE },
          order: { id: 'ASC' },
          lock: { mode: 'pessimistic_read' },
        })
      : [];
    if (shops.length !== shopIds.length) {
      throw new NotFoundException('Active shop not found');
    }
    return current;
  }
}
