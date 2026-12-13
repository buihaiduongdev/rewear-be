import { NotFoundException } from '@nestjs/common';

import { EntityManager, In } from 'typeorm';

import { Cart, CartItem } from '@/modules/cart/entities';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import type { PaymentOrderSnapshot } from '@/modules/payment/schemas/payment.schema';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';

import {
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
  ORDER_STATUS,
} from './constants/order.constant';
import { Order, OrderEvent } from './entities';
import type { OrderPaymentMethod } from './schemas/order.schema';

export interface CreateCheckoutOrdersInput {
  checkoutId: string;
  buyerId: string;
  paymentMethod: OrderPaymentMethod;
  paymentId?: string | null;
  walletDebitId?: string | null;
  actorId: string | null;
  snapshots: PaymentOrderSnapshot[];
  now: Date;
}

export async function assertActiveCheckoutShops(
  manager: EntityManager,
  orders: readonly Pick<PaymentOrderSnapshot, 'shopId'>[],
) {
  const shopIds = [...new Set(orders.map((order) => order.shopId))].sort();
  if (!shopIds.length) return;
  const shops = await manager.find(Shop, {
    where: { id: In(shopIds), status: ShopStatus.ACTIVE },
    order: { id: 'ASC' },
    lock: { mode: 'pessimistic_read' },
  });
  if (shops.length !== shopIds.length)
    throw new NotFoundException('Active shop not found');
}

export async function createOrdersFromSnapshots(
  manager: EntityManager,
  outboxService: OutboxService,
  input: CreateCheckoutOrdersInput,
): Promise<Order[]> {
  const {
    checkoutId,
    buyerId,
    paymentMethod,
    paymentId = null,
    walletDebitId = null,
    actorId,
    snapshots,
    now,
  } = input;
  const isCod = paymentMethod === ORDER_PAYMENT_METHOD.COD;
  const action = isCod ? ORDER_EVENT_ACTION.PLACED : ORDER_EVENT_ACTION.PAID;
  const sellerConfirmBy = new Date(
    now.getTime() + ORDER_POLICY.SELLER_CONFIRM_WINDOW_MS,
  );
  const orders: Order[] = [];

  for (const snapshot of snapshots) {
    const coinDiscount = snapshot.coinDiscount ?? 0;
    const total = snapshot.subtotal + snapshot.shippingFee - coinDiscount;
    const order = await manager.save(
      Order,
      manager.create(Order, {
        checkoutOrderId: snapshot.checkoutOrderId,
        checkoutId,
        buyerId,
        shopId: snapshot.shopId,
        shopName: snapshot.shopName,
        paymentMethod,
        paymentId,
        walletDebitId,
        subtotal: snapshot.subtotal,
        shippingFee: snapshot.shippingFee,
        coinDiscount,
        total,
        address: snapshot.address,
        items: snapshot.items,
        status: ORDER_STATUS.PENDING,
        commissionBasisPoints: ORDER_POLICY.DEFAULT_COMMISSION_BASIS_POINTS,
        sellerConfirmBy,
      }),
    );
    await manager.save(
      OrderEvent,
      manager.create(OrderEvent, {
        orderId: order.id,
        action,
        actorId,
        reason: null,
        createdAt: now,
      }),
    );
    await outboxService.record(manager, {
      eventType: EVENT_TYPES.ORDER_CREATED,
      resourceId: order.id,
      payload: {
        orderId: order.id,
        buyerId: order.buyerId,
        shopId: order.shopId,
      },
    });
    const productIds = snapshot.items.map((item) => item.productId);
    await manager.update(
      Product,
      {
        id: In(productIds),
        reservationId: checkoutId,
        status: ProductStatus.HELD,
      },
      isCod
        ? { reservedOrderId: order.id, heldUntil: null, reservationId: null }
        : {
            status: ProductStatus.SOLD,
            heldUntil: null,
            reservationId: null,
            soldOrderId: order.id,
            soldAt: now,
          },
    );
    orders.push(order);
  }
  return orders;
}

export async function clearCheckoutCartItems(
  manager: EntityManager,
  buyerId: string,
  productIds: string[],
): Promise<void> {
  const cart = await manager.findOneBy(Cart, { userId: buyerId });
  if (cart && productIds.length > 0) {
    await manager.delete(CartItem, {
      cartId: cart.id,
      productId: In(productIds),
    });
  }
}
