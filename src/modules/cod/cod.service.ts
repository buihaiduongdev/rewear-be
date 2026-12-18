import { ConflictException, Injectable } from '@nestjs/common';

import { DataSource, EntityManager, In } from 'typeorm';

import { Category } from '@/modules/category/entities';
import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import { CoinService } from '@/modules/coins/coin.service';
import { OutboxService } from '@/modules/event/outbox.service';
import {
  clearCheckoutCartItems,
  createOrdersFromSnapshots,
} from '@/modules/order/checkout-order-creation.helper';
import {
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_STATUS,
} from '@/modules/order/constants/order.constant';
import { Order, OrderEvent } from '@/modules/order/entities';
import { assertOrderPlacementLimits } from '@/modules/order/order-placement-limits';
import { OrderService } from '@/modules/order/order.service';
import {
  HYDRATE_ORDER_EVENT_ACTIONS,
  toOrderResponse,
} from '@/modules/order/schemas/order.schema';
import { PAYMENT_ATTEMPT_STATE } from '@/modules/payment/constants/payment.constant';
import { PaymentAttempt } from '@/modules/payment/entities';
import { PaymentPricing } from '@/modules/payment/payment.pricing';
import type { PaymentOrderSnapshot } from '@/modules/payment/schemas/payment.schema';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { ShopFinanceService } from '@/modules/shop-finance/shop-finance.service';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';
import { User } from '@/modules/user/entities';

import { COD_FAULT_PARTY } from './constants/cod.constant';
import {
  codOrderTotalSchema,
  type PlaceCodInput,
  placeCodSchema,
  type ResolveCodReturnInput,
} from './schemas/cod.schema';

@Injectable()
export class CodService {
  constructor(
    private readonly db: DataSource,
    private readonly paymentPricing: PaymentPricing,
    private readonly outboxService: OutboxService,
    private readonly coinService: CoinService,
    private readonly orderService: OrderService,
    private readonly shopFinanceService: ShopFinanceService,
  ) {}

  async place(
    buyerId: string,
    checkoutId: string,
    { expectedTotal }: PlaceCodInput,
  ) {
    const existing = await this.db.getRepository(Order).find({
      where: { buyerId, checkoutId, paymentMethod: ORDER_PAYMENT_METHOD.COD },
      order: { id: 'ASC' },
    });
    if (existing.length) {
      this.assertExpectedTotal(existing, expectedTotal);
      return this.hydrateOrders(this.db.manager, existing);
    }

    let quote: Awaited<ReturnType<PaymentPricing['quote']>>;
    try {
      quote = await this.paymentPricing.quote(buyerId, checkoutId);
    } catch (error) {
      const replay = await this.db.getRepository(Order).find({
        where: { buyerId, checkoutId, paymentMethod: ORDER_PAYMENT_METHOD.COD },
        order: { id: 'ASC' },
      });
      if (replay.length) {
        this.assertExpectedTotal(replay, expectedTotal);
        return this.hydrateOrders(this.db.manager, replay);
      }
      throw error;
    }

    return this.db.transaction(async (manager) => {
      await manager.findOne(User, {
        where: { id: buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const checkout = await manager.findOneOrFail(Checkout, {
        where: { id: checkoutId, buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const replay = await manager.find(Order, {
        where: { buyerId, checkoutId, paymentMethod: ORDER_PAYMENT_METHOD.COD },
        order: { id: 'ASC' },
      });
      if (replay.length) {
        this.assertExpectedTotal(replay, expectedTotal);
        return this.hydrateOrders(manager, replay);
      }
      if (checkout.status !== CHECKOUT_STATUS.HELD)
        throw new ConflictException('An active checkout is required');

      const attempts = await manager.find(PaymentAttempt, {
        where: { checkoutId },
      });
      if (
        attempts.some(
          (attempt) =>
            attempt.state !== PAYMENT_ATTEMPT_STATE.FAILED &&
            attempt.state !== PAYMENT_ATTEMPT_STATE.REFUNDED,
        )
      ) {
        throw new ConflictException(
          'Resolve the previous payment before choosing COD',
        );
      }

      const snapshots = await this.paymentPricing.snapshot(
        manager,
        checkout,
        quote,
      );
      this.assertExpectedTotal(
        snapshots.map((order) => ({
          total: order.subtotal + order.shippingFee - (order.coinDiscount ?? 0),
        })),
        expectedTotal,
      );
      const { ids, now } = await this.validateReservedStock(
        manager,
        checkout,
        snapshots,
      );
      await assertOrderPlacementLimits(
        manager,
        buyerId,
        ORDER_PAYMENT_METHOD.COD,
        snapshots.length,
        now,
      );
      const orders = await this.createOrders(
        manager,
        buyerId,
        checkoutId,
        snapshots,
        now,
      );
      await this.coinService.recordOrderDebits(manager, checkout, orders);
      checkout.status = CHECKOUT_STATUS.COMPLETED;
      await manager.save(checkout);
      await clearCheckoutCartItems(manager, buyerId, ids);
      return orders.map((order) => toOrderResponse(order, []));
    });
  }

  private async hydrateOrders(manager: EntityManager, orders: Order[]) {
    const events = await manager.find(OrderEvent, {
      where: {
        orderId: In(orders.map((order) => order.id)),
        action: In([...HYDRATE_ORDER_EVENT_ACTIONS]),
      },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    const byOrderId = new Map<string, OrderEvent[]>();
    for (const event of events) {
      const list = byOrderId.get(event.orderId);
      if (list) list.push(event);
      else byOrderId.set(event.orderId, [event]);
    }
    return orders.map((order) =>
      toOrderResponse(order, byOrderId.get(order.id) ?? []),
    );
  }

  async resolveReturnedOrder(
    adminId: string,
    orderId: string,
    data: ResolveCodReturnInput,
  ) {
    return this.db.transaction(async (manager) => {
      const order = await manager.findOneOrFail(Order, {
        where: { id: orderId, paymentMethod: ORDER_PAYMENT_METHOD.COD },
        lock: { mode: 'pessimistic_write' },
      });
      const shipment = await manager.findOneOrFail(Shipment, {
        where: { orderId },
        lock: { mode: 'pessimistic_write' },
      });
      const events = await manager.find(OrderEvent, {
        where: {
          orderId,
          action: In([...HYDRATE_ORDER_EVENT_ACTIONS]),
        },
        order: { createdAt: 'ASC', id: 'ASC' },
      });
      if (
        order.status === ORDER_STATUS.CANCELLED &&
        events.some(
          (event) => event.action === ORDER_EVENT_ACTION.RETURN_INSPECTED,
        )
      ) {
        return toOrderResponse(order, events);
      }
      const now = new Date();
      await this.orderService.releaseCodReturnedVerified(
        manager,
        order,
        now,
        data.sellable,
        adminId,
        data.reason,
      );
      if (data.fault === COD_FAULT_PARTY.SELLER) {
        await this.shopFinanceService.recordCodShippingDebit(
          manager,
          order,
          shipment.carrierFee ?? order.shippingFee,
          adminId,
        );
      }
      return toOrderResponse(order, [
        ...events,
        {
          action: ORDER_EVENT_ACTION.RETURN_INSPECTED,
          reason: data.reason,
          createdAt: now,
        },
      ]);
    });
  }

  private async validateReservedStock(
    manager: EntityManager,
    checkout: Checkout,
    snapshots: PaymentOrderSnapshot[],
  ) {
    const ids = snapshots
      .flatMap((order) => order.items.map((item) => item.productId))
      .sort();
    const products = await manager.find(Product, {
      where: { id: In(ids) },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    await this.lockStockEligibility(manager, products, snapshots);
    const now = new Date();
    const stockIsNoLongerReserved =
      !checkout.expiresAt ||
      checkout.expiresAt <= now ||
      ids.length !== new Set(ids).size ||
      products.length !== ids.length ||
      products.some(
        (product) =>
          product.status !== ProductStatus.HELD ||
          product.reservationId !== checkout.id ||
          !product.categoryId,
      );
    if (stockIsNoLongerReserved)
      throw new ConflictException('Checkout stock is no longer reserved');
    return { ids, now };
  }

  private async lockStockEligibility(
    manager: EntityManager,
    products: Product[],
    snapshots: PaymentOrderSnapshot[],
  ) {
    const categoryIds = [
      ...new Set(
        products.flatMap((product) =>
          product.categoryId ? [product.categoryId] : [],
        ),
      ),
    ].sort();
    if (categoryIds.length > 0) {
      const activeCategories = await manager.find(Category, {
        where: { id: In(categoryIds), isActive: true },
        lock: { mode: 'pessimistic_read' },
      });
      if (activeCategories.length !== categoryIds.length) {
        throw new ConflictException('Category is inactive or missing');
      }
    }
    const shopIds = [...new Set(snapshots.map((order) => order.shopId))].sort();
    if (shopIds.length > 0) {
      const activeShops = await manager.find(Shop, {
        where: { id: In(shopIds), status: ShopStatus.ACTIVE },
        lock: { mode: 'pessimistic_read' },
      });
      if (activeShops.length !== shopIds.length) {
        throw new ConflictException('Shop is inactive or missing');
      }
    }
  }

  private async createOrders(
    manager: EntityManager,
    buyerId: string,
    checkoutId: string,
    snapshots: PaymentOrderSnapshot[],
    now: Date,
  ) {
    for (const snapshot of snapshots) {
      const total =
        snapshot.subtotal + snapshot.shippingFee - (snapshot.coinDiscount ?? 0);
      if (!codOrderTotalSchema.safeParse(total).success) {
        throw new ConflictException('Order total is outside COD limits');
      }
    }
    return createOrdersFromSnapshots(manager, this.outboxService, {
      checkoutId,
      buyerId,
      paymentMethod: ORDER_PAYMENT_METHOD.COD,
      actorId: buyerId,
      snapshots,
      now,
    });
  }

  private assertExpectedTotal(
    orders: { total: number }[],
    expectedTotal: number,
  ) {
    if (
      !placeCodSchema.shape.expectedTotal.safeParse(expectedTotal).success ||
      orders.reduce((sum, order) => sum + order.total, 0) !== expectedTotal
    )
      throw new ConflictException(
        'COD total changed; review the current shipping quote before placing',
      );
  }
}
