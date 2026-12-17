import { randomUUID } from 'node:crypto';

import type { EntityManager } from 'typeorm';

import { CartItemFactory } from '@/database/factories/cart-item.factory';
import { CartFactory } from '@/database/factories/cart.factory';
import { CategoryFactory } from '@/database/factories/category.factory';
import { ChatConversationFactory } from '@/database/factories/chat-conversation.factory';
import { ChatMessageFactory } from '@/database/factories/chat-message.factory';
import { CheckoutOrderFactory } from '@/database/factories/checkout-order.factory';
import { CheckoutFactory } from '@/database/factories/checkout.factory';
import { MediaFactory } from '@/database/factories/media.factory';
import { OrderFactory } from '@/database/factories/order.factory';
import { PickupLocationFactory } from '@/database/factories/pickup-location.factory';
import { ProductMediaFactory } from '@/database/factories/product-media.factory';
import { ProductModerationFactory } from '@/database/factories/product-moderation.factory';
import { ProductFactory } from '@/database/factories/product.factory';
import { ShopFollowFactory } from '@/database/factories/shop-follow.factory';
import { ShopMemberFactory } from '@/database/factories/shop-member.factory';
import { ShopFactory } from '@/database/factories/shop.factory';
import { UserAddressFactory } from '@/database/factories/user-address.factory';
import { UserFactory } from '@/database/factories/user.factory';
import { WishlistItemFactory } from '@/database/factories/wishlist-item.factory';
import { SHIPMENT_STATUS } from '@/infrastructure/shipping/provider/ghn/constants/ghn.constant';
import { ShopMemberRoleAssignment } from '@/modules/authorization/entities/shop-member-role-assignment.entity';
import { ShopRole } from '@/modules/authorization/entities/shop-role.entity';
import { ShopRoleService } from '@/modules/authorization/shop-role.service';
import { Cart, CartItem } from '@/modules/cart/entities';
import { Category } from '@/modules/category/entities';
import { ChatConversation, ChatMessage } from '@/modules/chat/entities';
import { sendChatSchema } from '@/modules/chat/schemas/chat.schema';
import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout, CheckoutOrder } from '@/modules/checkout/entities';
import { CoinAccount } from '@/modules/coins/entities';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { Media, ProductMedia } from '@/modules/media/entities';
import { MediaRole } from '@/modules/media/enums';
import { ProductModeration } from '@/modules/moderation/entities';
import {
  ORDER_CANCELLATION_REASON,
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
  ORDER_STATUS,
} from '@/modules/order/constants';
import { Order, OrderEvent } from '@/modules/order/entities';
import { OrderDeliveryVerification } from '@/modules/order/entities/order-delivery-verification.entity';
import { Product } from '@/modules/product/entities';
import { ProductCondition, ProductStatus } from '@/modules/product/enums';
import { ShopRating, ShopRatingVersion } from '@/modules/ratings/entities';
import { SHIPMENT_STATE } from '@/modules/shipment/constants/shipment.constant';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { ShopKyc } from '@/modules/shop-kyc/entities/shop-kyc.entity';
import { Shop, ShopMember } from '@/modules/shop/entities';
import { ShopFollow } from '@/modules/shop/entities/shop-follow.entity';
import { ShopMemberRole } from '@/modules/shop/enums';
import { UserAddress } from '@/modules/user-address/entities';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';
import {
  WALLET_CREDIT_REASON,
  WALLET_TRANSACTION_TYPE,
} from '@/modules/wallet/constants/wallet.constant';
import { WalletAccount, WalletTransaction } from '@/modules/wallet/entities';
import { WishlistItem } from '@/modules/wishlist/entities';

import {
  DEFAULT_SEED_PASSWORD,
  SEED_ACCOUNTS,
  SEED_CATEGORIES,
  SEED_PICKUP_LOCATIONS,
  SEED_SHOPS,
  SEED_USER_ADDRESSES,
} from './catalog';

export async function runInitialDataSeed(manager: EntityManager) {
  const userFactory = new UserFactory(manager.getRepository(User));
  const categoryFactory = new CategoryFactory(manager.getRepository(Category));
  const shopFactory = new ShopFactory(manager.getRepository(Shop));
  const memberFactory = new ShopMemberFactory(
    manager.getRepository(ShopMember),
  );
  const productFactory = new ProductFactory(manager.getRepository(Product));
  const moderationFactory = new ProductModerationFactory(
    manager.getRepository(ProductModeration),
  );
  const mediaFactory = new MediaFactory(manager.getRepository(Media));
  const linkFactory = new ProductMediaFactory(
    manager.getRepository(ProductMedia),
  );
  const userAddressFactory = new UserAddressFactory(
    manager.getRepository(UserAddress),
  );
  const pickupLocationFactory = new PickupLocationFactory(
    manager.getRepository(PickupLocation),
  );
  const cartFactory = new CartFactory(manager.getRepository(Cart));
  const cartItemFactory = new CartItemFactory(manager.getRepository(CartItem));
  const wishlistItemFactory = new WishlistItemFactory(
    manager.getRepository(WishlistItem),
  );
  const shopFollowFactory = new ShopFollowFactory(
    manager.getRepository(ShopFollow),
  );
  const chatConversationFactory = new ChatConversationFactory(
    manager.getRepository(ChatConversation),
  );
  const chatMessageFactory = new ChatMessageFactory(
    manager.getRepository(ChatMessage),
  );

  const userRepo = manager.getRepository(User);
  const users: User[] = [];
  for (const [index, account] of SEED_ACCOUNTS.entries()) {
    const email = `${account.key}.demo@seed.rewear.test`;
    const existing = await userRepo.findOneBy({ email });
    if (existing) {
      if (existing.fullName !== account.fullName) {
        existing.fullName = account.fullName;
        await userRepo.save(existing);
      }
      users.push(existing);
    } else {
      users.push(
        await userFactory.create(
          {
            fullName: account.fullName,
            email,
            role: index === 0 ? UserRole.ADMIN : UserRole.USER,
          },
          { password: DEFAULT_SEED_PASSWORD },
        ),
      );
    }
  }

  const categories: Category[] = [];
  for (const category of SEED_CATEGORIES) {
    categories.push(
      await categoryFactory.create({
        name: category.name,
        slug: `seed-demo-${category.slug}`,
        requiredMeasurements: category.requiredMeasurements,
      }),
    );
  }

  const shops: Shop[] = [];
  for (const [index, data] of SEED_SHOPS.entries()) {
    const logo = await mediaFactory.create({
      uploadedById: users[index + 2].id,
      storageKey: `seed/shops/shop-${index}.jpg`,
      visibility: 'public',
      isAttached: true,
    });
    const shop = await shopFactory.create({ ...data, logoMediaId: logo.id });
    await memberFactory.create({
      shopId: shop.id,
      userId: users[index + 2].id,
    });
    await new ShopRoleService(manager.connection).initializeDefaultRoles(
      shop.id,
      manager,
    );
    shops.push(shop);
  }

  if (shops[0] && users[2] && users[0]) {
    const now = new Date();
    await manager.save(ShopKyc, {
      shopId: shops[0].id,
      applicantId: users[2].id,
      frontMediaId: null,
      backMediaId: null,
      documentNumber: '079201001234',
      submittedAt: now,
      reviewedById: users[0].id,
      reviewedAt: now,
      reason: null,
    });
  }

  const staffIndex = SEED_ACCOUNTS.findIndex(
    (a) => a.key === 'second-story-staff',
  );
  if (staffIndex >= 0 && shops[0]) {
    const staffMember = await memberFactory.create({
      shopId: shops[0].id,
      userId: users[staffIndex].id,
      memberRole: ShopMemberRole.STAFF,
    });
    const staffRole = await manager.getRepository(ShopRole).findOneBy({
      shopId: shops[0].id,
      name: 'STAFF',
    });
    if (staffRole) {
      await manager.save(ShopMemberRoleAssignment, {
        memberId: staffMember.id,
        roleId: staffRole.id,
      });
    }
  }

  const products: Product[] = [];
  const states = [
    ProductStatus.DRAFT,
    ProductStatus.PENDING_REVIEW,
    ProductStatus.SUSPENDED,
    ProductStatus.INACTIVE,
    ProductStatus.HELD,
    ProductStatus.SOLD,
  ];
  const seedPrices = [
    145_000, 195_000, 260_000, 340_000, 420_000, 550_000, 720_000, 980_000,
    1_350_000, 1_850_000,
  ];
  const seedParcels = [
    { weightGrams: 350, lengthCm: 24, widthCm: 18, heightCm: 4 },
    { weightGrams: 750, lengthCm: 28, widthCm: 22, heightCm: 6 },
    { weightGrams: 1_400, lengthCm: 32, widthCm: 25, heightCm: 10 },
    { weightGrams: 2_600, lengthCm: 38, widthCm: 28, heightCm: 14 },
    { weightGrams: 4_200, lengthCm: 42, widthCm: 32, heightCm: 18 },
  ];

  for (let index = 0; index < 36; index++) {
    const category = categories[index % categories.length];
    const item = SEED_CATEGORIES[index % SEED_CATEGORIES.length];
    const shopIndex = Math.floor(index / categories.length) % shops.length;
    const status = index < 30 ? ProductStatus.ACTIVE : states[index - 30];
    const product = await productFactory.create({
      categoryId: category.id,
      shopId: shops[shopIndex].id,
      title: status === ProductStatus.DRAFT ? null : item.title,
      description: status === ProductStatus.DRAFT ? null : item.description,
      condition: status === ProductStatus.DRAFT ? null : ProductCondition.GOOD,
      color: status === ProductStatus.DRAFT ? null : item.color,
      size: status === ProductStatus.DRAFT ? null : item.size,
      brand: null,
      measurements: status === ProductStatus.DRAFT ? {} : item.measurements,
      repairs:
        status !== ProductStatus.DRAFT && index === 3
          ? 'The zipper was replaced and works smoothly.'
          : null,
      price:
        status === ProductStatus.DRAFT
          ? null
          : seedPrices[index % seedPrices.length],
      shippingPackage:
        status === ProductStatus.DRAFT
          ? null
          : seedParcels[index % seedParcels.length],
      status,
      publishedAt: [
        ProductStatus.ACTIVE,
        ProductStatus.INACTIVE,
        ProductStatus.HELD,
        ProductStatus.SOLD,
      ].includes(status)
        ? new Date()
        : null,
      heldUntil:
        status === ProductStatus.HELD ? new Date(Date.now() + 600000) : null,
      soldAt: status === ProductStatus.SOLD ? new Date() : null,
    });
    products.push(product);
    if (status !== ProductStatus.DRAFT) {
      await moderationFactory.create({
        productId: product.id,
        reason:
          status === ProductStatus.SUSPENDED
            ? 'Demo suspension: listing requires review.'
            : null,
      });
    }
    const media = await mediaFactory.create({
      uploadedById: users[shopIndex + 2].id,
      storageKey: `seed/products/${item.photo}-${index}.jpg`,
      sizeBytes: item.sizeBytes,
    });
    await linkFactory.create({
      mediaId: media.id,
      productId: product.id,
      role: MediaRole.COVER,
      angle: 'FRONT',
      sortOrder: 0,
    });
    const extraAngles = [
      {
        angle: 'BACK',
        suffix: 'back',
        sizeBytes: item.backSizeBytes,
        sortOrder: 1,
      },
      {
        angle: 'LABEL',
        suffix: 'label',
        sizeBytes: item.labelSizeBytes,
        sortOrder: 2,
      },
    ] as const;
    for (const extra of extraAngles) {
      const storageKey = `seed/products/${item.photo}-${extra.suffix}.jpg`;
      const extraMedia =
        (await manager.getRepository(Media).findOneBy({ storageKey })) ??
        (await mediaFactory.create({
          uploadedById: users[shopIndex + 2].id,
          storageKey,
          sizeBytes: extra.sizeBytes,
        }));
      await linkFactory.create({
        mediaId: extraMedia.id,
        productId: product.id,
        role: MediaRole.GALLERY,
        angle: extra.angle,
        sortOrder: extra.sortOrder,
      });
    }
  }

  const userByKey = new Map<string, User>();
  for (const [index, account] of SEED_ACCOUNTS.entries()) {
    userByKey.set(account.key, users[index]);
  }

  const userAddresses: UserAddress[] = [];
  for (const addressData of SEED_USER_ADDRESSES) {
    const user = userByKey.get(addressData.accountKey);
    if (!user) continue;
    userAddresses.push(
      await userAddressFactory.create({
        userId: user.id,
        recipientName: addressData.recipientName,
        phone: addressData.phone,
        addressLine: addressData.addressLine1,
        provinceId: addressData.provinceId,
        provinceName: addressData.provinceName,
        districtId: addressData.districtId,
        districtName: addressData.districtName,
        wardCode: addressData.wardCode,
        wardName: addressData.wardName,
        isDefault: addressData.isDefault,
      }),
    );
  }

  const pickupLocations: PickupLocation[] = [];
  for (const locationData of SEED_PICKUP_LOCATIONS) {
    const shop = shops[locationData.shopIndex];
    if (!shop) continue;
    pickupLocations.push(
      await pickupLocationFactory.create({
        shopId: shop.id,
        contactName: locationData.contactName,
        phone: locationData.phone,
        addressLine1: locationData.addressLine1,
        provinceId: locationData.provinceId,
        provinceName: locationData.provinceName,
        districtId: locationData.districtId,
        districtName: locationData.districtName,
        wardCode: locationData.wardCode,
        wardName: locationData.wardName,
        countryCode: 'VN',
      }),
    );
  }

  // Seed cart with initial items for demo accounts (Admin and Buyer)
  const admin = users[0];
  const buyer = users[1];
  const adminCart = await cartFactory.create({ userId: admin.id });
  const buyerCart = await cartFactory.create({ userId: buyer.id });

  const adminCartItems: CartItem[] = [
    await cartItemFactory.create({
      cartId: adminCart.id,
      productId: products[0].id,
    }),
    await cartItemFactory.create({
      cartId: adminCart.id,
      productId: products[1].id,
    }),
    await cartItemFactory.create({
      cartId: adminCart.id,
      productId: products[6].id,
    }),
  ];

  const buyerCartItems: CartItem[] = [
    await cartItemFactory.create({
      cartId: buyerCart.id,
      productId: products[2].id,
    }),
    await cartItemFactory.create({
      cartId: buyerCart.id,
      productId: products[7].id,
    }),
  ];

  const orders = await seedBuyerOrders(manager, {
    users,
    shops,
    categories,
    userAddresses,
    pickupLocations,
  });

  await seedShopRatings(manager, {
    users,
    shops,
    categories,
    userAddresses,
  });

  const wishlist: WishlistItem[] = [];
  for (const product of [products[0], products[6], products[12]]) {
    wishlist.push(
      await wishlistItemFactory.create({
        userId: buyer.id,
        productId: product.id,
      }),
    );
  }
  const follows: ShopFollow[] = [];
  const conversations: ChatConversation[] = [];
  for (const shop of shops) {
    follows.push(
      await shopFollowFactory.create({ userId: buyer.id, shopId: shop.id }),
    );
    const now = new Date();
    const conversation = await chatConversationFactory.create({
      buyerId: buyer.id,
      shopId: shop.id,
      buyerLastReadAt: now,
      shopLastReadAt: null,
      lastMessageAt: now,
    });
    const payload = sendChatSchema.parse({
      text: 'Hello! Is this item still available?',
    });
    const message = await chatMessageFactory.create({
      conversationId: conversation.id,
      senderId: buyer.id,
      text: payload.text,
    });
    await new OutboxService().record(manager, {
      eventType: EVENT_TYPES.CHAT_MESSAGE_CREATED,
      resourceId: conversation.id,
      payload: {
        messageId: message.id,
        conversationId: conversation.id,
        buyerId: conversation.buyerId,
        shopId: conversation.shopId,
        senderId: message.senderId,
      },
    });
    conversations.push(conversation);
  }

  const coinAccountRepo = manager.getRepository(CoinAccount);
  const walletAccountRepo = manager.getRepository(WalletAccount);
  const walletCreditRepo = manager.getRepository(WalletTransaction);
  for (const account of [admin, buyer]) {
    if (!(await coinAccountRepo.findOneBy({ userId: account.id }))) {
      await coinAccountRepo.save(
        coinAccountRepo.create({
          userId: account.id,
          balance: 50_000,
          heldBalance: 0,
        }),
      );
    }
    if (!(await walletAccountRepo.findOneBy({ userId: account.id }))) {
      await walletAccountRepo.save(
        walletAccountRepo.create({
          userId: account.id,
          balance: 300_000,
        }),
      );
      await walletCreditRepo.save(
        walletCreditRepo.create({
          type: WALLET_TRANSACTION_TYPE.CREDIT,
          userId: account.id,
          orderId: null,
          paymentId: null,
          amount: 300_000,
          coinAmount: 0,
          reason: WALLET_CREDIT_REASON.ORDER_CANCELLED,
        }),
      );
    }
  }

  const carts: Cart[] = [adminCart, buyerCart];
  const cartItems: CartItem[] = [...adminCartItems, ...buyerCartItems];

  return {
    users,
    shops,
    categories,
    products,
    userAddresses,
    pickupLocations,
    carts,
    cartItems,
    orders,
    wishlist,
    follows,
    conversations,
    cart: adminCart,
  };
}

export async function seedBuyerOrders(
  manager: EntityManager,
  {
    users,
    shops,
    categories,
    userAddresses,
    pickupLocations,
  }: {
    users: User[];
    shops: Shop[];
    categories: Category[];
    userAddresses: UserAddress[];
    pickupLocations: PickupLocation[];
  },
) {
  const buyer = users[1];
  const productFactory = new ProductFactory(manager.getRepository(Product));
  const moderationFactory = new ProductModerationFactory(
    manager.getRepository(ProductModeration),
  );
  const mediaFactory = new MediaFactory(manager.getRepository(Media));
  const linkFactory = new ProductMediaFactory(
    manager.getRepository(ProductMedia),
  );
  const checkoutFactory = new CheckoutFactory(manager.getRepository(Checkout));
  const checkoutOrderFactory = new CheckoutOrderFactory(
    manager.getRepository(CheckoutOrder),
  );
  const orderFactory = new OrderFactory(manager.getRepository(Order));
  // Demo COD orders keep their own reserved products, separate from the demo carts.
  const buyerAddress = userAddresses.find(
    (address) => address.userId === buyer.id && address.isDefault,
  );
  if (!buyerAddress) throw new Error('Seed buyer must have a default address');
  const orders: Order[] = [];
  const orderFixtures = [
    ...shops.map((shop, index) => ({
      shop,
      index,
      status: ORDER_STATUS.PENDING,
    })),
    { shop: shops[0], index: 0, status: ORDER_STATUS.PREPARING },
    { shop: shops[1], index: 1, status: ORDER_STATUS.SHIPPING },
    { shop: shops[2], index: 2, status: ORDER_STATUS.DELIVERED },
  ];
  for (const { shop, index, status } of orderFixtures) {
    const existing = await manager
      .getRepository(Order)
      .findOneBy({ buyerId: buyer.id, shopId: shop.id, status });
    if (existing) {
      orders.push(existing);
      continue;
    }
    const sellerConfirmBy = new Date(
      Date.now() + ORDER_POLICY.SELLER_CONFIRM_WINDOW_MS,
    );
    const item = SEED_CATEGORIES[index];
    const accepted = status !== ORDER_STATUS.PENDING;
    const delivered = status === ORDER_STATUS.DELIVERED;
    const inTransit = status === ORDER_STATUS.SHIPPING || delivered;
    const product = await productFactory.create({
      categoryId: categories[index].id,
      shopId: shop.id,
      title: item.title,
      description: item.description,
      color: item.color,
      size: item.size,
      brand: null,
      measurements: item.measurements,
      status: delivered ? ProductStatus.SOLD : ProductStatus.HELD,
      heldUntil: null,
      soldAt: null,
    });
    await moderationFactory.create({
      productId: product.id,
      reason: null,
    });
    const media = await mediaFactory.create({
      uploadedById: users[index + 2].id,
      storageKey: `seed/products/${item.photo}-order-${index}-${status}.jpg`,
      sizeBytes: item.sizeBytes,
    });
    await linkFactory.create({
      mediaId: media.id,
      productId: product.id,
      role: MediaRole.COVER,
      angle: 'FRONT',
      sortOrder: 0,
    });
    const subtotal = product.price!;
    const shippingFee = 30000;
    const address = {
      recipientName: buyerAddress.recipientName,
      phone: buyerAddress.phone,
      addressLine1: buyerAddress.addressLine,
      addressLine2: null,
      countryCode: 'VN',
      provinceId: buyerAddress.provinceId,
      provinceName: buyerAddress.provinceName,
      districtId: buyerAddress.districtId,
      districtName: buyerAddress.districtName,
      wardCode: buyerAddress.wardCode,
      wardName: buyerAddress.wardName,
      postalCode: null,
      deliveryInstructions: null,
    };
    const items = [
      {
        productId: product.id,
        title: product.title!,
        price: subtotal,
        size: product.size,
        condition: product.condition!,
        coverUrl: `${process.env.STORAGE_PUBLIC_BASE_URL?.replace(/\/+$/, '')}/seed/products/${item.photo}-order-${index}-${status}.jpg`,
        shippingPackage: product.shippingPackage,
      },
    ];
    const checkout = await checkoutFactory.create({
      buyerId: buyer.id,
      requestId: randomUUID(),
      addressId: buyerAddress.id,
      address,
      requestedProductIds: [product.id],
      status: CHECKOUT_STATUS.COMPLETED,
      expiresAt: null,
      removedItems: [],
    });
    const checkoutOrder = await checkoutOrderFactory.create({
      checkoutId: checkout.id,
      shopId: shop.id,
      address,
      items,
      subtotal,
      shippingFee,
    });
    const order = await orderFactory.create({
      checkoutId: checkout.id,
      checkoutOrderId: checkoutOrder.id,
      paymentMethod: ORDER_PAYMENT_METHOD.COD,
      buyerId: buyer.id,
      shopId: shop.id,
      shopName: shop.name,
      status,
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      sellerConfirmBy,
      address,
      items,
    });
    const now = order.createdAt;
    const milestone = {
      acceptedAt: accepted ? now : null,
      handoverBy: accepted
        ? new Date(now.getTime() + ORDER_POLICY.HANDOVER_WINDOW_MS)
        : null,
      deliveryObservedAt: delivered ? now : null,
      deliveryVerifiedAt: delivered ? now : null,
      disputeDeadlineAt: delivered
        ? new Date(now.getTime() + ORDER_POLICY.DISPUTE_WINDOW_MS)
        : null,
    };
    await manager.getRepository(Order).update(order.id, milestone);
    Object.assign(order, milestone);
    await manager.getRepository(OrderEvent).save({
      orderId: order.id,
      action: ORDER_EVENT_ACTION.PLACED,
      actorId: buyer.id,
      reason: null,
    });
    if (accepted) {
      await manager.getRepository(OrderEvent).save({
        orderId: order.id,
        action: ORDER_EVENT_ACTION.ACCEPTED,
        actorId: users[index + 2].id,
        reason: null,
      });
    }
    if (inTransit) {
      const pickup = pickupLocations.find(
        (location) => location.shopId === shop.id,
      );
      if (!pickup || !product.shippingPackage) {
        throw new Error('Seed shipment must have a pickup location and parcel');
      }
      const from = {
        name: pickup.contactName,
        phone: pickup.phone,
        addressLine1: pickup.addressLine1,
        countryCode: pickup.countryCode,
        provinceName: pickup.provinceName,
        wardName: pickup.wardName,
      };
      const to = {
        name: buyerAddress.recipientName,
        phone: buyerAddress.phone,
        addressLine1: buyerAddress.addressLine,
        countryCode: 'VN',
        provinceName: buyerAddress.provinceName,
        wardName: buyerAddress.wardName,
      };
      // This is a local fixture, not a carrier booking; never schedule polling.
      await manager.getRepository(Shipment).save({
        orderId: order.id,
        state: SHIPMENT_STATE.BOOKED,
        orderCode: null,
        payload: { seed: true, simulated: true },
        input: { from, to, parcel: product.shippingPackage, value: subtotal },
        quotedParcel: product.shippingPackage,
        codAmount: order.total,
        providerStatus: delivered
          ? SHIPMENT_STATUS.DELIVERED
          : SHIPMENT_STATUS.PICKED,
        providerUpdatedAt: now,
        pickedObservedAt: now,
        nextQueryAt: null,
      });
      await manager.getRepository(OrderEvent).save({
        orderId: order.id,
        action: ORDER_EVENT_ACTION.SHIPPING,
        actorId: null,
        reason: null,
      });
      if (delivered) {
        await manager.getRepository(OrderDeliveryVerification).save({
          orderId: order.id,
          deliveredAt: now,
          disputeDeadlineAt: new Date(
            now.getTime() + ORDER_POLICY.DISPUTE_WINDOW_MS,
          ),
          actorId: users[0].id,
          reason: 'Simulated delivery for demo orders',
          evidence: 'Seed fixture; not a carrier record',
        });
        await manager.getRepository(OrderEvent).save({
          orderId: order.id,
          action: ORDER_EVENT_ACTION.DELIVERED,
          actorId: null,
          reason: null,
        });
      }
    }
    await manager
      .getRepository(Product)
      .update(
        product.id,
        delivered
          ? { soldOrderId: order.id, soldAt: now }
          : { reservedOrderId: order.id },
      );
    orders.push(order);
  }

  const existingBuyerCount = await manager
    .getRepository(Order)
    .countBy({ buyerId: buyer.id });
  const extraNeeded = Math.max(0, 24 - existingBuyerCount);
  for (let extraIndex = 0; extraIndex < extraNeeded; extraIndex++) {
    const shopIndex = extraIndex % shops.length;
    const catIndex = extraIndex % categories.length;
    const shop = shops[shopIndex];
    const item = SEED_CATEGORIES[catIndex];
    const isCancelled = extraIndex % 6 === 5;
    const status = isCancelled
      ? ORDER_STATUS.CANCELLED
      : ORDER_STATUS.COMPLETED;

    const product = await productFactory.create({
      categoryId: categories[catIndex].id,
      shopId: shop.id,
      title: item.title,
      description: item.description,
      color: item.color,
      size: item.size,
      brand: null,
      measurements: item.measurements,
      status: isCancelled ? ProductStatus.ACTIVE : ProductStatus.SOLD,
      heldUntil: null,
      soldAt: null,
    });
    await moderationFactory.create({ productId: product.id, reason: null });
    const storageKey = `seed/products/${item.photo}-${catIndex}.jpg`;
    const media =
      (await manager.getRepository(Media).findOneBy({ storageKey })) ??
      (await mediaFactory.create({
        uploadedById: users[shopIndex + 2].id,
        storageKey,
        sizeBytes: item.sizeBytes,
      }));
    await linkFactory.create({
      mediaId: media.id,
      productId: product.id,
      role: MediaRole.COVER,
      angle: 'FRONT',
      sortOrder: 0,
    });
    const subtotal = product.price!;
    const shippingFee = 30000;
    const address = {
      recipientName: buyerAddress.recipientName,
      phone: buyerAddress.phone,
      addressLine1: buyerAddress.addressLine,
      addressLine2: null,
      countryCode: 'VN',
      provinceId: buyerAddress.provinceId,
      provinceName: buyerAddress.provinceName,
      districtId: buyerAddress.districtId,
      districtName: buyerAddress.districtName,
      wardCode: buyerAddress.wardCode,
      wardName: buyerAddress.wardName,
      postalCode: null,
      deliveryInstructions: null,
    };
    const items = [
      {
        productId: product.id,
        title: product.title!,
        price: subtotal,
        size: product.size,
        condition: product.condition!,
        coverUrl: `${process.env.STORAGE_PUBLIC_BASE_URL?.replace(/\/+$/, '')}/seed/products/${item.photo}-${catIndex}.jpg`,
        shippingPackage: product.shippingPackage,
      },
    ];
    const checkout = await checkoutFactory.create({
      buyerId: buyer.id,
      requestId: randomUUID(),
      addressId: buyerAddress.id,
      address,
      requestedProductIds: [product.id],
      status: CHECKOUT_STATUS.COMPLETED,
      expiresAt: null,
      removedItems: [],
    });
    const checkoutOrder = await checkoutOrderFactory.create({
      checkoutId: checkout.id,
      shopId: shop.id,
      address,
      items,
      subtotal,
      shippingFee,
    });
    const order = await orderFactory.create({
      checkoutId: checkout.id,
      checkoutOrderId: checkoutOrder.id,
      paymentMethod: ORDER_PAYMENT_METHOD.COD,
      buyerId: buyer.id,
      shopId: shop.id,
      shopName: shop.name,
      status,
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      sellerConfirmBy: new Date(
        Date.now() - (extraIndex + 2) * ORDER_POLICY.SELLER_CONFIRM_WINDOW_MS,
      ),
      address,
      items,
    });
    const ts = new Date(Date.now() - (extraIndex + 2) * 86_400_000);
    await manager.getRepository(Order).update(
      order.id,
      isCancelled
        ? {
            cancelledAt: ts,
            cancellationReason: ORDER_CANCELLATION_REASON.BUYER_CANCELLED,
            cancellationNote: 'Buyer changed their mind',
          }
        : {
            acceptedAt: ts,
            deliveryObservedAt: ts,
            deliveryVerifiedAt: ts,
            receiptConfirmedAt: ts,
          },
    );
    if (!isCancelled && product.shippingPackage) {
      await manager.getRepository(Shipment).save({
        orderId: order.id,
        state: SHIPMENT_STATE.BOOKED,
        orderCode: null,
        payload: { seed: true, simulated: true },
        input: {
          from: { name: shop.name },
          to: { name: address.recipientName, phone: address.phone },
          parcel: product.shippingPackage,
          value: subtotal,
        },
        quotedParcel: product.shippingPackage,
        codAmount: order.total,
        carrierFee: shippingFee,
        providerStatus: SHIPMENT_STATUS.DELIVERED,
        providerUpdatedAt: ts,
        pickedObservedAt: ts,
        nextQueryAt: null,
      });
    }
    if (!isCancelled) {
      await manager.getRepository(Product).update(product.id, {
        soldOrderId: order.id,
        soldAt: ts,
      });
    }
    orders.push(order);
  }

  return orders;
}

const SEED_SHOP_REVIEWS = [
  [
    {
      reviewerIndex: 5, // Mai Lê
      stars: 5,
      comment: 'Clean fabric, accurate measurements and packed neatly.',
      reply: 'Thank you for giving this piece a second home!',
    },
    {
      reviewerIndex: 3, // Tuấn Trần
      stars: 4,
      comment: 'Exact color as in photos, arrived quickly in good condition.',
      reply: null,
    },
    {
      reviewerIndex: 1, // Minh Anh
      stars: 5,
      comment: 'Soft cotton, zero pilling, fits true to the chest measurement.',
      reply: 'So glad the fit worked out for you!',
    },
    {
      reviewerIndex: 6, // An Võ
      stars: 5,
      comment:
        'Carefully steamed and wrapped in recycled paper before shipping.',
      reply: null,
    },
    {
      reviewerIndex: 4, // Hà Phạm
      stars: 4,
      comment:
        'Minor hem wear was clearly disclosed, great value for the price.',
      reply: 'Appreciate the honest feedback!',
    },
    {
      reviewerIndex: 0, // Seed Admin
      stars: 5,
      comment: 'Fast dispatch via GHN and exactly as described.',
      reply: null,
    },
  ],
  [
    {
      reviewerIndex: 6, // An Võ
      stars: 5,
      comment: 'Denim quality is great, stitching still looks crisp.',
      reply: 'Glad it fits well! Thanks for supporting secondhand.',
    },
    {
      reviewerIndex: 4, // Hà Phạm
      stars: 5,
      comment: 'Disclosed wear was spot on, super smooth delivery.',
      reply: null,
    },
    {
      reviewerIndex: 1, // Minh Anh
      stars: 4,
      comment:
        'Nice vintage wash and sturdy zipper, slightly heavier than expected.',
      reply: null,
    },
    {
      reviewerIndex: 2, // Linh Nguyễn
      stars: 5,
      comment: 'True vintage cut with clean lining and no stains.',
      reply: 'Thank you for shopping with us!',
    },
    {
      reviewerIndex: 5, // Mai Lê
      stars: 5,
      comment: 'Helpful reply on shoulder width before I placed the order.',
      reply: null,
    },
  ],
  [
    {
      reviewerIndex: 2, // Linh Nguyễn
      stars: 4,
      comment: 'Light and comfy piece, matches the listed size chart.',
      reply: 'Appreciate the kind words!',
    },
    {
      reviewerIndex: 5, // Mai Lê
      stars: 5,
      comment: 'Fast handover and thoughtfully folded with zero odor.',
      reply: null,
    },
    {
      reviewerIndex: 1, // Minh Anh
      stars: 5,
      comment: 'Buttons intact and fabric feels fresh right out of the parcel.',
      reply: null,
    },
    {
      reviewerIndex: 6, // An Võ
      stars: 4,
      comment: 'Good everyday staple, arrived within two days.',
      reply: 'Happy to hear it arrived quickly!',
    },
    {
      reviewerIndex: 3, // Tuấn Trần
      stars: 5,
      comment:
        'Accurate flat-lay measurements, would buy from this shop again.',
      reply: null,
    },
  ],
] as const;

async function seedShopRatings(
  manager: EntityManager,
  {
    users,
    shops,
    categories,
    userAddresses,
  }: {
    users: User[];
    shops: Shop[];
    categories: Category[];
    userAddresses: UserAddress[];
  },
) {
  const productFactory = new ProductFactory(manager.getRepository(Product));
  const checkoutFactory = new CheckoutFactory(manager.getRepository(Checkout));
  const checkoutOrderFactory = new CheckoutOrderFactory(
    manager.getRepository(CheckoutOrder),
  );
  const orderFactory = new OrderFactory(manager.getRepository(Order));
  const now = new Date();

  for (const [shopIndex, shop] of shops.entries()) {
    const shopReviews = SEED_SHOP_REVIEWS[shopIndex] ?? [];
    for (const [reviewIndex, copy] of shopReviews.entries()) {
      const reviewer = users[copy.reviewerIndex];
      const address = userAddresses.find((a) => a.userId === reviewer.id);
      if (!address) continue;
      const catIndex = (shopIndex + reviewIndex) % categories.length;
      const category = categories[catIndex];
      const seedCat = SEED_CATEGORIES[catIndex];
      const subtotal = 220000;
      const shippingFee = 25000;
      const product = await productFactory.create({
        categoryId: category.id,
        shopId: shop.id,
        title: seedCat.title,
        description: seedCat.description,
        color: seedCat.color,
        size: seedCat.size,
        brand: null,
        measurements: seedCat.measurements,
        status: ProductStatus.SOLD,
        condition: ProductCondition.GOOD,
        price: subtotal,
      });
      const addressSnap = {
        recipientName: address.recipientName,
        phone: address.phone,
        addressLine: address.addressLine,
        provinceId: address.provinceId,
        provinceName: address.provinceName,
        wardCode: address.wardCode,
        wardName: address.wardName,
      };
      const items = [
        {
          productId: product.id,
          title: seedCat.title,
          price: subtotal,
          size: seedCat.size,
          condition: product.condition!,
          coverUrl: `${process.env.STORAGE_PUBLIC_BASE_URL?.replace(/\/+$/, '')}/seed/products/${seedCat.photo}-${catIndex}.jpg`,
          shippingPackage: product.shippingPackage,
        },
      ];
      const checkout = await checkoutFactory.create({
        buyerId: reviewer.id,
        requestId: randomUUID(),
        addressId: address.id,
        address: addressSnap,
        requestedProductIds: [product.id],
        status: CHECKOUT_STATUS.COMPLETED,
        expiresAt: null,
        removedItems: [],
      });
      const checkoutOrder = await checkoutOrderFactory.create({
        checkoutId: checkout.id,
        shopId: shop.id,
        address: addressSnap,
        items,
        subtotal,
        shippingFee,
      });
      const order = await orderFactory.create({
        checkoutId: checkout.id,
        checkoutOrderId: checkoutOrder.id,
        paymentMethod: ORDER_PAYMENT_METHOD.COD,
        buyerId: reviewer.id,
        shopId: shop.id,
        shopName: shop.name,
        status: ORDER_STATUS.DELIVERED,
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        sellerConfirmBy: now,
        address: addressSnap,
        items,
        acceptedAt: now,
        deliveryObservedAt: now,
      });
      await manager.getRepository(Order).update(order.id, {
        deliveryVerifiedAt: now,
        disputeDeadlineAt: new Date(
          now.getTime() + ORDER_POLICY.DISPUTE_WINDOW_MS,
        ),
      });
      await manager.getRepository(Product).update(product.id, {
        soldOrderId: order.id,
        soldAt: now,
      });
      if (product.shippingPackage) {
        await manager.getRepository(Shipment).save({
          orderId: order.id,
          state: SHIPMENT_STATE.BOOKED,
          orderCode: null,
          payload: { seed: true, simulated: true },
          input: {
            from: { name: shop.name },
            to: { name: address.recipientName, phone: address.phone },
            parcel: product.shippingPackage,
            value: subtotal,
          },
          quotedParcel: product.shippingPackage,
          codAmount: order.total,
          carrierFee: shippingFee,
          providerStatus: SHIPMENT_STATUS.DELIVERED,
          providerUpdatedAt: now,
          pickedObservedAt: now,
          nextQueryAt: null,
        });
      }
      const verification = await manager
        .getRepository(OrderDeliveryVerification)
        .save({
          orderId: order.id,
          deliveredAt: now,
          disputeDeadlineAt: new Date(
            now.getTime() + ORDER_POLICY.DISPUTE_WINDOW_MS,
          ),
          actorId: users[0].id,
          reason: 'Simulated delivery for seeded shop review',
          evidence: 'Seed fixture',
        });

      const rating = await manager.getRepository(ShopRating).save({
        buyerId: reviewer.id,
        shopId: shop.id,
        orderId: order.id,
        deliveryVerificationId: verification.id,
        stars: copy.stars,
        comment: copy.comment,
        mediaIds: [],
        revision: 1,
        reply: copy.reply,
        replyRevision: copy.reply ? 1 : 0,
      });
      await manager.getRepository(ShopRatingVersion).save({
        ratingId: rating.id,
        actorId: reviewer.id,
        kind: 'BUYER',
        revision: 1,
        snapshot: {
          stars: copy.stars,
          comment: copy.comment,
          mediaIds: [],
        },
      });
      if (copy.reply) {
        await manager.getRepository(ShopRatingVersion).save({
          ratingId: rating.id,
          actorId: users[shopIndex + 2].id,
          kind: 'REPLY',
          revision: 1,
          snapshot: { reply: copy.reply },
        });
      }
    }
  }
}
