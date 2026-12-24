import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  Optional,
} from '@nestjs/common';

import { DataSource, EntityManager, ILike, In, MoreThanOrEqual } from 'typeorm';

import { StorageService } from '@/infrastructure/storage/storage.service';
import { Category } from '@/modules/category/entities';
import { CoinService } from '@/modules/coins/coin.service';
import { OutboxService } from '@/modules/event/outbox.service';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import {
  SHIPMENT_STATE,
  UNSAFE_CARRIER_REVIEW_REASONS,
} from '@/modules/shipment/constants/shipment.constant';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { Shop, ShopMember } from '@/modules/shop/entities';
import { ShopMemberRole, ShopStatus } from '@/modules/shop/enums';
import { WALLET_TRANSACTION_TYPE } from '@/modules/wallet/constants/wallet.constant';
import { WalletTransaction } from '@/modules/wallet/entities';
import { WalletService } from '@/modules/wallet/wallet.service';

import {
  ORDER_CANCEL_STATE,
  ORDER_CANCELLATION_REASON,
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
  ORDER_STATUS,
} from './constants/order.constant';
import { Order, OrderEvent } from './entities';
import { recordOrderEvent } from './order-event.helper';
import {
  HYDRATE_ORDER_EVENT_ACTIONS,
  type OrderCancellationReason,
  type OrderListInput,
  type RejectOrderInput,
  toOrderResponse,
} from './schemas/order.schema';

export async function assertShopOrderManager(
  manager: EntityManager,
  userId: string,
  shopId: string,
  lock = false,
): Promise<void> {
  const member = await manager.findOne(ShopMember, {
    where: {
      shopId,
      userId,
      memberRole: ShopMemberRole.OWNER,
    },
    lock: lock ? { mode: 'pessimistic_read' } : undefined,
  });
  if (!member) {
    throw new ForbiddenException('Shop order management access required');
  }
}

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);

  constructor(
    private readonly db: DataSource,
    private readonly walletService: WalletService,
    private readonly outboxService: OutboxService,
    private readonly coinService: CoinService,
    @Optional() private readonly storageService?: StorageService,
  ) {}

  buyerList(buyerId: string, input: OrderListInput) {
    return this.list(this.db.manager, { buyerId }, input);
  }

  async buyerDetail(buyerId: string, id: string) {
    return this.detail(
      this.db.manager,
      await this.db.getRepository(Order).findOneByOrFail({ id, buyerId }),
    );
  }

  async shopList(_userId: string, shopId: string, input: OrderListInput) {
    return this.list(this.db.manager, { shopId }, input);
  }

  async shopDetail(_userId: string, shopId: string, id: string) {
    return this.detail(
      this.db.manager,
      await this.db.getRepository(Order).findOneByOrFail({ id, shopId }),
    );
  }

  async adminList(input: OrderListInput) {
    return this.list(this.db.manager, {}, input);
  }

  async adminDetail(id: string) {
    return this.detail(
      this.db.manager,
      await this.db.getRepository(Order).findOneByOrFail({ id }),
    );
  }

  async revenueAnalytics(scope: { shopId?: string }, days: number) {
    const now = new Date();
    const ictOffsetMs = 7 * 60 * 60 * 1000;
    const toIctDateKey = (date: Date) =>
      new Date(date.getTime() + ictOffsetMs).toISOString().slice(0, 10);

    const startDate = new Date(
      now.getTime() - (days - 1) * 24 * 60 * 60 * 1000,
    );
    const startKey = toIctDateKey(startDate);
    const queryFrom = new Date(`${startKey}T00:00:00.000+07:00`);

    const orders = await this.db.getRepository(Order).find({
      where: {
        ...scope,
        createdAt: MoreThanOrEqual(queryFrom),
      },
      select: {
        id: true,
        status: true,
        paymentMethod: true,
        subtotal: true,
        total: true,
        commissionBasisPoints: true,
        createdAt: true,
      },
    });

    const dailyMap = new Map<
      string,
      {
        date: string;
        gmv: number;
        platformFee: number;
        netRevenue: number;
        orders: number;
      }
    >();
    for (let i = days - 1; i >= 0; i--) {
      const key = toIctDateKey(
        new Date(now.getTime() - i * 24 * 60 * 60 * 1000),
      );
      dailyMap.set(key, {
        date: key,
        gmv: 0,
        platformFee: 0,
        netRevenue: 0,
        orders: 0,
      });
    }

    const paymentMap = new Map<string, { orders: number; gmv: number }>();
    const statusMap = new Map<string, number>();

    let grossMerchandiseValue = 0;
    let platformFee = 0;
    let netSellerRevenue = 0;
    let completedOrders = 0;
    let cancelledOrders = 0;
    let disputedOrders = 0;

    for (const order of orders) {
      statusMap.set(order.status, (statusMap.get(order.status) ?? 0) + 1);
      if (order.status === ORDER_STATUS.COMPLETED) completedOrders += 1;
      if (order.status === ORDER_STATUS.CANCELLED) {
        cancelledOrders += 1;
        continue;
      }
      if (
        order.status === ORDER_STATUS.DISPUTE ||
        order.status === ORDER_STATUS.RETURNS
      ) {
        disputedOrders += 1;
      }

      const fee = Math.round(
        (order.subtotal * order.commissionBasisPoints) / 10_000,
      );
      const net = Math.max(0, order.subtotal - fee);
      grossMerchandiseValue += order.subtotal;
      platformFee += fee;
      netSellerRevenue += net;

      const dayKey = toIctDateKey(order.createdAt);
      const bucket = dailyMap.get(dayKey);
      if (bucket) {
        bucket.gmv += order.subtotal;
        bucket.platformFee += fee;
        bucket.netRevenue += net;
        bucket.orders += 1;
      }

      const pay = paymentMap.get(order.paymentMethod) ?? { orders: 0, gmv: 0 };
      pay.orders += 1;
      pay.gmv += order.subtotal;
      paymentMap.set(order.paymentMethod, pay);
    }

    return {
      days,
      summary: {
        grossMerchandiseValue,
        platformFee,
        netSellerRevenue,
        totalOrders: orders.length,
        completedOrders,
        cancelledOrders,
        disputedOrders,
      },
      daily: [...dailyMap.values()],
      byPaymentMethod: [...paymentMap.entries()]
        .map(([method, stats]) => ({ method, ...stats }))
        .sort((a, b) => b.gmv - a.gmv),
      byStatus: [...statusMap.entries()]
        .map(([status, count]) => ({ status, orders: count }))
        .sort((a, b) => b.orders - a.orders),
    };
  }

  private async list(
    manager: EntityManager,
    scope: { buyerId?: string; shopId?: string },
    input: OrderListInput,
  ) {
    const baseWhere = {
      ...scope,
      ...(input.status ? { status: input.status } : {}),
    };
    const searchPattern = input.search ? `%${input.search}%` : null;
    const orders = await manager.find(Order, {
      where: searchPattern
        ? [
            { ...baseWhere, orderCode: ILike(searchPattern) },
            { ...baseWhere, shopName: ILike(searchPattern) },
          ]
        : baseWhere,
      order: { createdAt: 'DESC', id: 'DESC' },
      take: input.limit ?? 100,
      skip: input.offset ?? 0,
    });
    if (orders.length === 0) return [];
    const orderIds = orders.map((order) => order.id);
    const shopIds = [...new Set(orders.map((o) => o.shopId))];
    const [shipments, events, shops] = await Promise.all([
      manager.find(Shipment, {
        where: { orderId: In(orderIds) },
        select: { orderId: true, orderCode: true, deliveryEvidence: true },
      }),
      manager.find(OrderEvent, {
        where: {
          orderId: In(orderIds),
          action: In([...HYDRATE_ORDER_EVENT_ACTIONS]),
        },
        order: { createdAt: 'ASC', id: 'ASC' },
      }),
      shopIds.length
        ? manager.find(Shop, {
            where: { id: In(shopIds) },
            relations: { logoMedia: true },
          })
        : Promise.resolve([]),
    ]);
    const shipmentByOrderId = new Map(shipments.map((s) => [s.orderId, s]));
    const shopLogoById = new Map(
      shops.map((shop) => [
        shop.id,
        this.storageService && shop.logoMedia && !shop.logoMedia.retiredAt
          ? this.storageService.getPublicUrl(shop.logoMedia.storageKey)
          : null,
      ]),
    );
    const eventsByOrderId = new Map<string, OrderEvent[]>();
    for (const event of events) {
      const list = eventsByOrderId.get(event.orderId);
      if (list) list.push(event);
      else eventsByOrderId.set(event.orderId, [event]);
    }
    return orders.map((order) => {
      const shipment = shipmentByOrderId.get(order.id);
      return toOrderResponse(order, eventsByOrderId.get(order.id) ?? [], {
        trackingCode: shipment?.orderCode ?? null,
        deliveryEvidence: shipment?.deliveryEvidence ?? null,
        shopLogoUrl: shopLogoById.get(order.shopId) ?? null,
      });
    });
  }

  async accept(userId: string, shopId: string, id: string) {
    const result = await this.db.transaction(async (manager) => {
      const order = await manager.findOneOrFail(Order, {
        where: { id, shopId },
        lock: { mode: 'pessimistic_write' },
      });
      if (order.status === ORDER_STATUS.PREPARING)
        return { order, expired: false };
      if (order.status !== ORDER_STATUS.PENDING)
        throw new ConflictException('Order is no longer awaiting confirmation');
      const now = new Date();
      if (order.sellerConfirmBy <= now) {
        await this.cancel(
          manager,
          order,
          now,
          ORDER_CANCELLATION_REASON.SELLER_CONFIRM_TIMEOUT,
          null,
          null,
        );
        return { order, expired: true };
      }
      order.status = ORDER_STATUS.PREPARING;
      if (order.paymentMethod === ORDER_PAYMENT_METHOD.COD)
        order.handoverBy = new Date(
          now.getTime() + ORDER_POLICY.HANDOVER_WINDOW_MS,
        );
      await manager.save(order);
      await recordOrderEvent(manager, this.outboxService, {
        orderId: id,
        order,
        action: ORDER_EVENT_ACTION.ACCEPTED,
        actorId: userId,
        now,
      });
      return { order, expired: false };
    });
    if (result.expired)
      throw new ConflictException(
        'Seller confirmation deadline has passed; order cancelled and refunded',
      );
    return this.detail(this.db.manager, result.order);
  }

  async reject(
    userId: string,
    shopId: string,
    id: string,
    { reason }: RejectOrderInput,
  ) {
    const order = await this.db.transaction(async (manager) => {
      const order = await manager.findOneOrFail(Order, {
        where: { id, shopId },
        lock: { mode: 'pessimistic_write' },
      });
      if (order.status === ORDER_STATUS.CANCELLED) return order;
      if (order.status !== ORDER_STATUS.PENDING)
        throw new ConflictException('Order is no longer awaiting confirmation');
      const now = new Date();
      const expired = order.sellerConfirmBy <= now;
      await this.cancel(
        manager,
        order,
        now,
        expired
          ? ORDER_CANCELLATION_REASON.SELLER_CONFIRM_TIMEOUT
          : ORDER_CANCELLATION_REASON.SELLER_REJECTED,
        expired ? null : userId,
        expired ? null : reason,
      );
      return order;
    });
    return this.detail(this.db.manager, order);
  }

  async expireDue() {
    const due = await this.db
      .getRepository(Order)
      .createQueryBuilder('order')
      .where('order.status = :status', { status: ORDER_STATUS.PENDING })
      .andWhere('order.sellerConfirmBy <= :now', { now: new Date() })
      .andWhere('(order.expiryRetryAt IS NULL OR order.expiryRetryAt <= :now)')
      .orderBy('order.sellerConfirmBy', 'ASC')
      .addOrderBy('order.id', 'ASC')
      .take(100)
      .getMany();
    let expired = 0;
    for (const item of due) {
      try {
        expired += await this.db.transaction(async (manager) => {
          const order = await manager.findOneOrFail(Order, {
            where: { id: item.id },
            lock: { mode: 'pessimistic_write' },
          });
          const now = new Date();
          if (
            order.status !== ORDER_STATUS.PENDING ||
            order.sellerConfirmBy > now
          )
            return 0;
          await this.cancel(
            manager,
            order,
            now,
            ORDER_CANCELLATION_REASON.SELLER_CONFIRM_TIMEOUT,
            null,
            null,
          );
          return 1;
        });
      } catch {
        await this.db.getRepository(Order).update(
          { id: item.id, status: ORDER_STATUS.PENDING },
          {
            expiryRetryAt: new Date(Date.now() + ORDER_POLICY.EXPIRY_RETRY_MS),
          },
        );
        this.logger.error({
          orderId: item.id,
          message: 'Order expiry/refund failed; rolled back, retry required',
        });
      }
    }
    return expired;
  }

  async cancelCodPending(buyerId: string, id: string, reason?: string) {
    return this.cancelBuyerOrder(buyerId, id, ORDER_PAYMENT_METHOD.COD, reason);
  }

  async cancelBuyerOrder(
    buyerId: string,
    id: string,
    paymentMethod: Order['paymentMethod'],
    reason?: string,
  ) {
    const cancelReason = reason?.trim() || undefined;
    const order = await this.db.transaction(async (manager) => {
      const order = await manager.findOneOrFail(Order, {
        where: { id, buyerId, paymentMethod },
        lock: { mode: 'pessimistic_write' },
      });
      if (order.status === ORDER_STATUS.CANCELLED) return order;
      const now = new Date();
      if (order.status === ORDER_STATUS.PENDING) {
        const expired = order.sellerConfirmBy <= now;
        await this.cancel(
          manager,
          order,
          now,
          expired
            ? ORDER_CANCELLATION_REASON.SELLER_CONFIRM_TIMEOUT
            : ORDER_CANCELLATION_REASON.BUYER_CANCELLED,
          expired ? null : buyerId,
          expired ? null : (cancelReason ?? 'Buyer changed their mind'),
        );
        return order;
      }
      const shipment = await manager.findOne(Shipment, {
        where: { orderId: id },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        order.status !== ORDER_STATUS.PREPARING ||
        shipment?.pickedObservedAt
      ) {
        throw new ConflictException(
          'Order cancellation is only available before carrier pickup',
        );
      }
      if (!shipment) {
        order.cancelState = ORDER_CANCEL_STATE.APPROVED;
        await this.cancelBeforePickup(manager, order, now, cancelReason);
        return order;
      }
      if (order.cancelState === ORDER_CANCEL_STATE.APPROVED) return order;
      order.cancelState = ORDER_CANCEL_STATE.APPROVED;
      shipment.cancelRequestedAt ??= now;
      shipment.state = SHIPMENT_STATE.CANCEL_PENDING;
      shipment.nextQueryAt = now;
      await manager.save(order);
      await manager.save(shipment);
      await recordOrderEvent(manager, this.outboxService, {
        orderId: order.id,
        order,
        action: ORDER_EVENT_ACTION.CANCEL_REQUESTED,
        actorId: buyerId,
        reason: cancelReason ?? 'Buyer requested pre-handover cancellation',
        now,
      });
      return order;
    });
    return this.detail(this.db.manager, order);
  }

  async cancelBeforePickup(
    manager: EntityManager,
    order: Order,
    now: Date,
    reason?: string,
  ) {
    const canCancel =
      order.status === ORDER_STATUS.PREPARING &&
      order.cancelState === ORDER_CANCEL_STATE.APPROVED;
    if (!canCancel)
      throw new ConflictException(
        'Order cancellation requires approval and safe carrier state',
      );
    await this.cancel(
      manager,
      order,
      now,
      ORDER_CANCELLATION_REASON.BUYER_CANCEL_APPROVED,
      null,
      reason ?? 'Cancelled before carrier pickup',
    );
    order.cancelState = ORDER_CANCEL_STATE.CLOSED;
    await manager.save(order);
  }

  async releaseCodReturnedVerified(
    manager: EntityManager,
    order: Order,
    now: Date,
    sellable = true,
    actorId: string | null = null,
    note: string | null = null,
  ) {
    const shipment = await manager.findOne(Shipment, {
      where: { orderId: order.id },
      lock: { mode: 'pessimistic_write' },
    });
    const codReturnIsUnverified =
      order.paymentMethod !== ORDER_PAYMENT_METHOD.COD ||
      order.status !== ORDER_STATUS.RETURNS ||
      !order.carrierReturnedAt ||
      order.deliveryObservedAt ||
      shipment?.providerStatus !== 'returned' ||
      shipment.codCollectedAt ||
      shipment.carrierTransferredAt ||
      (shipment.reviewReason &&
        UNSAFE_CARRIER_REVIEW_REASONS.includes(shipment.reviewReason));
    if (codReturnIsUnverified)
      throw new ConflictException('Verified uncollected COD return required');
    await this.coinService.releaseOrderCoins(manager, order);
    await this.releaseStock(manager, order, sellable);
    order.status = ORDER_STATUS.CANCELLED;
    order.cancelState = ORDER_CANCEL_STATE.CLOSED;
    shipment.reviewReason = null;
    shipment.nextQueryAt = null;
    await manager.save(shipment);
    await manager.save(order);
    await recordOrderEvent(manager, this.outboxService, {
      orderId: order.id,
      order,
      action: ORDER_EVENT_ACTION.RETURN_INSPECTED,
      actorId,
      reason: note ?? 'Returned by carrier',
      now,
    });
  }

  private async cancel(
    manager: EntityManager,
    order: Order,
    now: Date,
    reason: OrderCancellationReason,
    actorId: string | null,
    note: string | null,
  ) {
    if (order.paymentMethod !== ORDER_PAYMENT_METHOD.COD)
      await this.walletService.creditCancellation(manager, order);
    else await this.coinService.releaseOrderCoins(manager, order);
    await this.releaseStock(manager, order);
    order.status = ORDER_STATUS.CANCELLED;
    await manager.save(order);
    await recordOrderEvent(manager, this.outboxService, {
      orderId: order.id,
      order,
      action:
        reason === ORDER_CANCELLATION_REASON.SELLER_REJECTED
          ? ORDER_EVENT_ACTION.REJECTED
          : reason === ORDER_CANCELLATION_REASON.BUYER_CANCELLED
            ? ORDER_EVENT_ACTION.BUYER_CANCELLED
            : reason === ORDER_CANCELLATION_REASON.BUYER_CANCEL_APPROVED
              ? ORDER_EVENT_ACTION.CANCEL_APPROVED
              : ORDER_EVENT_ACTION.EXPIRED,
      actorId,
      reason: note,
      now,
    });
  }

  private async releaseStock(
    manager: EntityManager,
    order: Order,
    sellable = true,
  ) {
    const ids = [...new Set(order.items.map((item) => item.productId))].sort();
    if (!ids.length) return [];
    const products = await manager.find(Product, {
      where: { id: In(ids) },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
    const { categories, shop } = await this.stockReleaseEligibility(
      manager,
      order,
      products,
    );
    const review: string[] = [];
    const updates: {
      id: string;
      status: ProductStatus;
      clearTimestamps: boolean;
      clearReservedOrder: boolean;
    }[] = [];

    for (const id of ids) {
      const product = products.find((item) => item.id === id);
      const update =
        product &&
        this.getStockReleaseUpdate(order, product, categories, shop, sellable);
      if (!update) {
        review.push(id);
        continue;
      }
      updates.push(update);
    }

    if (updates.length > 0) {
      await manager.query(
        `
        UPDATE products AS p
        SET status = u.new_status::"products_status_enum",
            "soldAt" = CASE WHEN u.clear_timestamps THEN NULL ELSE p."soldAt" END,
            "heldUntil" = CASE WHEN u.clear_timestamps THEN NULL ELSE p."heldUntil" END,
            "soldOrderId" = NULL,
            "reservedOrderId" = CASE WHEN u.clear_reserved THEN NULL ELSE p."reservedOrderId" END,
            "updatedAt" = NOW()
        FROM (
          SELECT * FROM unnest(
            $1::uuid[],
            $2::varchar[],
            $3::boolean[],
            $4::boolean[]
          ) AS t(id, new_status, clear_timestamps, clear_reserved)
        ) AS u
        WHERE p.id = u.id
        `,
        [
          updates.map((u) => u.id),
          updates.map((u) => u.status),
          updates.map((u) => u.clearTimestamps),
          updates.map((u) => u.clearReservedOrder),
        ],
      );
    }
    return review;
  }

  private getStockReleaseUpdate(
    order: Order,
    product: Product,
    categories: ReadonlyMap<string, Category>,
    shop: Shop | null,
    sellable: boolean,
  ) {
    const codOwned =
      order.paymentMethod === ORDER_PAYMENT_METHOD.COD &&
      product.reservedOrderId === order.id &&
      product.status === ProductStatus.HELD;
    if (this.requiresStockReleaseReview(order, product, codOwned)) return null;

    const clearTimestamps = product.status === ProductStatus.SOLD || codOwned;
    const eligible =
      sellable &&
      shop?.status === ShopStatus.ACTIVE &&
      Boolean(
        product.categoryId && categories.get(product.categoryId)?.isActive,
      );
    const availableStatus = eligible
      ? ProductStatus.ACTIVE
      : ProductStatus.INACTIVE;
    return {
      id: product.id,
      status: clearTimestamps ? availableStatus : product.status,
      clearTimestamps,
      clearReservedOrder: codOwned,
    };
  }

  private requiresStockReleaseReview(
    order: Order,
    product: Product,
    codOwned: boolean,
  ) {
    const soldOrderMismatch =
      product.soldOrderId !== order.id &&
      (!codOwned || Boolean(product.soldOrderId));
    const reservedByAnotherOrder =
      product.reservedOrderId && product.reservedOrderId !== order.id;
    return (
      soldOrderMismatch ||
      reservedByAnotherOrder ||
      product.reservationId ||
      product.shopId !== order.shopId ||
      (!codOwned && product.status === ProductStatus.HELD)
    );
  }

  private async stockReleaseEligibility(
    manager: EntityManager,
    order: Order,
    products: Product[],
  ) {
    const categoryIds = [
      ...new Set(
        products.flatMap((product) =>
          product.categoryId ? [product.categoryId] : [],
        ),
      ),
    ].sort();
    const categories = new Map<string, Category>();
    if (categoryIds.length > 0) {
      const categoryRows = await manager.find(Category, {
        where: { id: In(categoryIds) },
        lock: { mode: 'pessimistic_read' },
      });
      for (const category of categoryRows) {
        categories.set(category.id, category);
      }
    }
    const shop = await manager.findOne(Shop, {
      where: { id: order.shopId },
      lock: { mode: 'pessimistic_read' },
    });
    return { categories, shop };
  }

  private async detail(manager: EntityManager, order: Order) {
    const [events, credit, shipment] = await Promise.all([
      manager.find(OrderEvent, {
        where: { orderId: order.id },
        order: { createdAt: 'ASC', id: 'ASC' },
      }),
      manager.findOneBy(WalletTransaction, {
        orderId: order.id,
        type: WALLET_TRANSACTION_TYPE.CREDIT,
      }),
      manager.findOne(Shipment, {
        where: { orderId: order.id },
        select: { orderCode: true, deliveryEvidence: true },
      }),
    ]);
    return toOrderResponse(order, events, {
      events,
      trackingCode: shipment?.orderCode ?? null,
      deliveryEvidence: shipment?.deliveryEvidence ?? null,
      walletRefund: credit
        ? { id: credit.id, amount: credit.amount, creditedAt: credit.createdAt }
        : null,
    });
  }
}
