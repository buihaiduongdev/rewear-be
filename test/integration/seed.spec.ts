import * as argon2 from 'argon2';
import type { DataSource } from 'typeorm';

import { DEFAULT_SEED_PASSWORD } from '@/database/seeds/catalog';
import { runInitialDataSeed } from '@/database/seeds/initial-data.seed';
import { AuthorizationService } from '@/modules/authorization/authorization.service';
import { CartService } from '@/modules/cart/cart.service';
import { Cart, CartItem } from '@/modules/cart/entities';
import { Category } from '@/modules/category/entities';
import { ChatService } from '@/modules/chat/chat.service';
import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout, CheckoutOrder } from '@/modules/checkout/entities';
import { CodPolicy } from '@/modules/cod/policies/cod.policy';
import { CoinService } from '@/modules/coins/coin.service';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxEvent } from '@/modules/event/entities/outbox-event.entity';
import { OutboxService } from '@/modules/event/outbox.service';
import { ProductMedia } from '@/modules/media/entities';
import { ORDER_EVENT_ACTION, ORDER_STATUS } from '@/modules/order/constants';
import { Order, OrderEvent } from '@/modules/order/entities';
import { OrderFundingService } from '@/modules/order/order-funding.service';
import { OrderSettlementService } from '@/modules/order/order-settlement.service';
import { OrderService } from '@/modules/order/order.service';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { ProductService } from '@/modules/product/product.service';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { Shop, ShopMember } from '@/modules/shop/entities';
import { ShopService } from '@/modules/shop/shop.service';
import { UserAddress } from '@/modules/user-address/entities';
import { User } from '@/modules/user/entities';
import { WalletService } from '@/modules/wallet/wallet.service';
import { WishlistService } from '@/modules/wishlist/wishlist.service';

import { createTestDatabase } from '../support/database';
import type { TestDatabase } from '../support/database';

describe('Seed data (PostgreSQL)', () => {
  let database: TestDatabase;
  let db: DataSource;

  beforeAll(async () => {
    database = await createTestDatabase();
    db = database.dataSource;
  });

  afterAll(async () => {
    await database?.destroy();
  });

  it('creates accounts, shops and public products with images', async () => {
    const seed = await db.transaction(runInitialDataSeed);
    expect(seed.users).toHaveLength(7);
    expect(seed.shops).toHaveLength(3);
    expect(seed.categories).toHaveLength(6);
    expect(seed.products).toHaveLength(36);
    expect(seed.userAddresses).toHaveLength(13);
    expect(seed.pickupLocations).toHaveLength(3);
    expect(seed.cartItems).toHaveLength(5);
    expect(seed.orders).toHaveLength(6);
    expect(
      seed.orders.every((order) => /^RW-[0-9A-F]{10}$/.test(order.orderCode)),
    ).toBe(true);
    expect(new Set(seed.orders.map((order) => order.orderCode)).size).toBe(
      seed.orders.length,
    );
    const preparing = seed.orders.find(
      (order) => order.status === ORDER_STATUS.PREPARING,
    );
    expect(preparing?.buyerId).toBe(seed.users[1].id);
    expect(preparing?.acceptedAt).toBeTruthy();
    expect(preparing?.handoverBy!.getTime()).toBeGreaterThan(Date.now());
    expect(
      await db.getRepository(OrderEvent).findOneBy({
        orderId: preparing!.id,
        action: ORDER_EVENT_ACTION.ACCEPTED,
      }),
    ).not.toBeNull();
    for (const status of [ORDER_STATUS.SHIPPING, ORDER_STATUS.DELIVERED]) {
      const order = seed.orders.find(
        (candidate) => candidate.status === status,
      )!;
      const shipment = await db
        .getRepository(Shipment)
        .findOneByOrFail({ orderId: order.id });
      expect(shipment.nextQueryAt).toBeNull();
      expect(shipment.orderCode).toBeNull();
      expect(shipment.providerStatus).toBe(
        status === ORDER_STATUS.DELIVERED ? 'delivered' : 'picked',
      );
      const product = await db
        .getRepository(Product)
        .findOneByOrFail({ id: order.items[0].productId });
      expect(product.status).toBe(
        status === ORDER_STATUS.DELIVERED
          ? ProductStatus.SOLD
          : ProductStatus.HELD,
      );
      expect(product.soldOrderId).toBe(
        status === ORDER_STATUS.DELIVERED ? order.id : null,
      );
    }
    for (const shop of seed.shops) {
      const orders = await db
        .getRepository(Order)
        .findBy({ shopId: shop.id, status: ORDER_STATUS.PENDING });
      expect(orders).toHaveLength(1);
      expect(orders[0].buyerId).toBe(seed.users[1].id);
      const checkout = await db
        .getRepository(Checkout)
        .findOneByOrFail({ id: orders[0].checkoutId! });
      const checkoutOrder = await db
        .getRepository(CheckoutOrder)
        .findOneByOrFail({ id: orders[0].checkoutOrderId });
      expect(checkout.status).toBe(CHECKOUT_STATUS.COD_PLACED);
      expect(checkoutOrder.checkoutId).toBe(checkout.id);
      expect(checkoutOrder.shopId).toBe(shop.id);
      expect(orders[0].sellerConfirmBy.getTime()).toBeGreaterThan(Date.now());
      const product = await db
        .getRepository(Product)
        .findOneByOrFail({ id: orders[0].items[0].productId });
      expect(product.shopId).toBe(shop.id);
      expect(product.status).toBe(ProductStatus.HELD);
      expect(product.reservedOrderId).toBe(orders[0].id);
      expect(product.heldUntil).toBeNull();
      const placed = await db.getRepository(OrderEvent).findOneByOrFail({
        orderId: orders[0].id,
        action: ORDER_EVENT_ACTION.PLACED,
      });
      expect(placed.actorId).toBe(seed.users[1].id);
      expect(orders[0].total).toBe(orders[0].subtotal + orders[0].shippingFee);
    }
    expect(await db.getRepository(UserAddress).count()).toBe(13);
    expect(await db.getRepository(PickupLocation).count()).toBe(3);
    expect(await db.getRepository(Cart).count()).toBe(2);
    expect(await db.getRepository(CartItem).count()).toBe(5);
    expect(await db.getRepository(ProductMedia).count()).toBe(42);
    const admin = await db.getRepository(User).findOneOrFail({
      where: { id: seed.users[0].id },
      select: { id: true, password: true },
    });
    expect(await argon2.verify(admin.password!, DEFAULT_SEED_PASSWORD)).toBe(
      true,
    );
    const buyer = await db.getRepository(User).findOneOrFail({
      where: { id: seed.users[1].id },
      select: { id: true, password: true },
    });
    expect(await argon2.verify(buyer.password!, DEFAULT_SEED_PASSWORD)).toBe(
      true,
    );

    const wishlist = await new WishlistService(db, {
      getPublicUrl: (key: string) => `https://public.test/${key}`,
    } as never).findMine(buyer.id);
    expect(wishlist.totalCount).toBe(3);
    expect(wishlist.items.every((item) => item.product?.coverUrl)).toBe(true);
    const follows = await new ShopService(
      db.getRepository(Shop),
      {} as never,
      {} as never,
      {} as never,
      { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
      {} as never,
    ).findFollowedShops(buyer.id, {
      path: '',
      limit: 20,
    });
    expect(follows.meta.totalItems).toBe(3);
    const authorization = new AuthorizationService(db);
    const outbox = new OutboxService();
    const chat = new ChatService(
      db,
      authorization,
      {} as never,
      outbox,
      {} as never,
    );
    const conversations = await chat.listConversations(buyer.id, {
      limit: 20,
      offset: 0,
    });
    expect(conversations.items).toHaveLength(3);
    const sellerConversations = await chat.listConversations(seed.users[2].id, {
      limit: 20,
      offset: 0,
    });
    expect(sellerConversations.items[0].unreadCount).toBe(1);
    expect(
      await db.getRepository(OutboxEvent).countBy({
        eventType: EVENT_TYPES.CHAT_MESSAGE_CREATED,
      }),
    ).toBe(3);

    const products = new ProductService(
      db.getRepository(Product),
      db.getRepository(Category),
      db.getRepository(Shop),
      db.getRepository(ShopMember),
      db,
      new AuthorizationService(db),
      { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
      outbox,
    );
    const result = await products.findAll({ path: '/products', limit: 100 });
    expect(result.data).toHaveLength(30);
    expect(
      result.data.every(
        (product) =>
          product.status === ProductStatus.ACTIVE &&
          product.mediaCount === 1 &&
          product.coverUrl,
      ),
    ).toBe(true);

    const cartService = new CartService(db, {
      getPublicUrl: (key: string) => `https://public.test/${key}`,
    } as never);
    const adminCartView = await cartService.findMine(admin.id);
    expect(adminCartView.summary.itemCount).toBe(3);
    expect(adminCartView.summary.availableItemCount).toBe(3);
    expect(adminCartView.groups).toHaveLength(2);

    const buyerCartView = await cartService.findMine(buyer.id);
    expect(buyerCartView.summary.itemCount).toBe(2);
    expect(buyerCartView.summary.availableItemCount).toBe(2);
    expect(buyerCartView.groups).toHaveLength(2);

    const orderService = new OrderService(
      db,
      new WalletService(db),
      new CodPolicy(db),
      outbox,
      new CoinService(db),
    );
    const accepted = await orderService.accept(
      seed.users[2].id,
      seed.shops[0].id,
      seed.orders[0].id,
    );
    expect(accepted.status).toBe(ORDER_STATUS.PREPARING);
    const rejected = await orderService.reject(
      seed.users[3].id,
      seed.shops[1].id,
      seed.orders[1].id,
      { reason: 'Cannot fulfill this item' },
    );
    expect(rejected.status).toBe(ORDER_STATUS.CANCELLED);
    expect(rejected.stockReleaseReviewIds).toEqual([]);
    const released = await db
      .getRepository(Product)
      .findOneByOrFail({ id: seed.orders[1].items[0].productId });
    expect(released.status).toBe(ProductStatus.ACTIVE);
    expect(released.reservedOrderId).toBeNull();

    const delivered = seed.orders.find(
      (order) => order.status === ORDER_STATUS.DELIVERED,
    )!;
    const confirmed = await new OrderSettlementService(
      db,
      new OrderFundingService(),
      outbox,
    ).confirmReceipt(buyer.id, delivered.id);
    expect(confirmed.status).toBe(ORDER_STATUS.COMPLETED);
    expect(confirmed.receiptConfirmedAt).toBeTruthy();
    expect(
      await db.getRepository(OrderEvent).findOneBy({
        orderId: delivered.id,
        action: ORDER_EVENT_ACTION.RECEIPT_CONFIRMED,
      }),
    ).not.toBeNull();
  });
});
