import { randomUUID } from 'node:crypto';

import type { EntityManager } from 'typeorm';

import { CartItemFactory } from '@/database/factories/cart-item.factory';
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
import { CartItem } from '@/modules/cart/entities';
import { Category } from '@/modules/category/entities';
import { ChatConversation, ChatMessage } from '@/modules/chat/entities';
import { sendChatSchema } from '@/modules/chat/schemas/chat.schema';
import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout, CheckoutOrder } from '@/modules/checkout/entities';
import { CoinAccount } from '@/modules/coins/entities';
import {
  DISPUTE_CASE_STATE,
  DISPUTE_DECISION_OUTCOME,
  DISPUTE_ISSUE_STATE,
  DISPUTE_KIND,
  DISPUTE_PARTY,
  DISPUTE_RESPONSIBILITY,
  RETURN_BOOKING_INSTRUCTIONS,
  RETURN_POLICY,
  RETURN_STATE,
} from '@/modules/dispute/constants/dispute.constant';
import { DisputeCase } from '@/modules/dispute/entities/dispute-case.entity';
import { DisputeDecision } from '@/modules/dispute/entities/dispute-decision.entity';
import { DisputeIssue } from '@/modules/dispute/entities/dispute-issue.entity';
import { DisputeMessage } from '@/modules/dispute/entities/dispute-message.entity';
import { DisputeReturn } from '@/modules/dispute/entities/dispute-return.entity';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { Media, ProductMedia } from '@/modules/media/entities';
import { MediaRole, MediaType } from '@/modules/media/enums';
import { ProductModeration } from '@/modules/moderation/entities';
import {
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
  ORDER_STATUS,
} from '@/modules/order/constants';
import { Order, OrderEvent } from '@/modules/order/entities';
import {
  PAYMENT_ATTEMPT_STATE,
  PAYMENT_PROVIDER,
  PAYOS_STATUS,
} from '@/modules/payment/constants/payment.constant';
import { PaymentAttempt } from '@/modules/payment/entities/payment-attempt.entity';
import { Product } from '@/modules/product/entities';
import { ProductCondition, ProductStatus } from '@/modules/product/enums';
import { ShopRating } from '@/modules/ratings/entities';
import {
  REPORT_REASON,
  REPORT_STATUS,
  REPORT_TARGET,
} from '@/modules/reports/constants/report.constant';
import { ViolationReport } from '@/modules/reports/entities';
import { SHIPMENT_STATE } from '@/modules/shipment/constants/shipment.constant';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import {
  PAYOUT_STATUS,
  SHOP_LEDGER_ENTRY_TYPE,
} from '@/modules/shop-finance/constants/payout.constant';
import {
  ShopBankAccount,
  ShopLedgerEntry,
  ShopPayout,
  ShopSettlement,
} from '@/modules/shop-finance/entities';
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
  SEED_EXTRA_PRODUCTS,
  SEED_PICKUP_LOCATIONS,
  SEED_SHOPS,
  SEED_USER_ADDRESSES,
} from './catalog';

const SEED_DELIVERY_PROOF_URL =
  'https://pub-ec1e548287564fbcb0ba1e73616ca130.r2.dev/seed/shipper/delivery-proof-v2.jpg';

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
    const email = `${account.key}@demo.dev`;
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

  const staffIndex = SEED_ACCOUNTS.findIndex((a) => a.key === 'staff');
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

  const seedConditions = [
    ProductCondition.GOOD,
    ProductCondition.EXCELLENT,
    ProductCondition.PRISTINE,
    ProductCondition.FAIR,
  ];
  const clothingSizes = ['S', 'M', 'L', 'XL'];
  const footwearSizes = ['EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42'];

  const titlePrefixes = [
    '',
    'Vintage',
    'Pre-loved',
    'Relaxed',
    'Everyday',
    'Minimal',
    'Refined',
    'Soft',
    'Curated',
  ];

  const varySeedTitle = (baseTitle: string, step: number) => {
    const prefix = titlePrefixes[step % titlePrefixes.length];
    if (!prefix || baseTitle.toLowerCase().startsWith(prefix.toLowerCase())) {
      return baseTitle;
    }
    return `${prefix} ${baseTitle.charAt(0).toLowerCase()}${baseTitle.slice(1)}`;
  };

  const varySeedSize = (baseSize: string, slug: string, step: number) => {
    if (baseSize === 'One size') return baseSize;
    if (slug === 'footwear') {
      const start = Math.max(0, footwearSizes.indexOf(baseSize));
      return footwearSizes[(start + step) % footwearSizes.length];
    }
    const start = Math.max(0, clothingSizes.indexOf(baseSize));
    return clothingSizes[(start + step) % clothingSizes.length];
  };

  for (let index = 0; index < 36; index++) {
    const categoryIndex = index % categories.length;
    const category = categories[categoryIndex];
    const baseItem = SEED_CATEGORIES[categoryIndex];
    const categoryVariants = [
      { ...baseItem, isDemoSet: false },
      ...SEED_EXTRA_PRODUCTS.filter(
        (p) => p.categorySlug === baseItem.slug,
      ).map((p) => ({ ...p, isDemoSet: true })),
    ];
    const variantStep = Math.floor(index / categories.length);
    const item = categoryVariants[variantStep % categoryVariants.length];
    const shopIndex = variantStep % shops.length;
    const status = index < 30 ? ProductStatus.ACTIVE : states[index - 30];
    const product = await productFactory.create({
      categoryId: category.id,
      shopId: shops[shopIndex].id,
      title:
        status === ProductStatus.DRAFT
          ? null
          : varySeedTitle(item.title, variantStep),
      description: status === ProductStatus.DRAFT ? null : item.description,
      condition:
        status === ProductStatus.DRAFT
          ? null
          : seedConditions[index % seedConditions.length],
      color: status === ProductStatus.DRAFT ? null : item.color,
      size:
        status === ProductStatus.DRAFT
          ? null
          : varySeedSize(item.size, baseItem.slug, variantStep),
      brand: status === ProductStatus.DRAFT ? null : (item.brand ?? null),
      measurements: status === ProductStatus.DRAFT ? {} : item.measurements,
      repairs:
        status !== ProductStatus.DRAFT && index === 3
          ? 'The zipper was replaced and works smoothly.'
          : null,
      price:
        status === ProductStatus.DRAFT
          ? null
          : index < 6
            ? 2_000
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
    const coverKey = item.isDemoSet
      ? `seed/products/${item.photo}-front.jpg`
      : `seed/products/${item.photo}-${index}.jpg`;
    const media =
      (await manager
        .getRepository(Media)
        .findOneBy({ storageKey: coverKey })) ??
      (await mediaFactory.create({
        uploadedById: users[shopIndex + 2].id,
        storageKey: coverKey,
        sizeBytes: item.sizeBytes,
      }));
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

  const adminCartItems: CartItem[] = [
    await cartItemFactory.create({
      userId: admin.id,
      productId: products[0].id,
    }),
    await cartItemFactory.create({
      userId: admin.id,
      productId: products[1].id,
    }),
    await cartItemFactory.create({
      userId: admin.id,
      productId: products[6].id,
    }),
  ];

  const buyerCartItems: CartItem[] = [
    await cartItemFactory.create({
      userId: buyer.id,
      productId: products[2].id,
    }),
    await cartItemFactory.create({
      userId: buyer.id,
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

  const buyerCancelledOrder = orders.find(
    (order) =>
      order.buyerId === buyer.id && order.status === ORDER_STATUS.CANCELLED,
  );
  if (buyerCancelledOrder) {
    const subtotal = 2_500_000;
    const shippingFee = 30_000;
    const total = subtotal + shippingFee;
    const updatedItems = buyerCancelledOrder.items.map((item, idx) =>
      idx === 0 ? { ...item, price: subtotal } : item,
    );
    await manager.getRepository(Order).update(buyerCancelledOrder.id, {
      paymentMethod: ORDER_PAYMENT_METHOD.PAYOS,
      subtotal,
      shippingFee,
      total,
      items: updatedItems,
    });
    buyerCancelledOrder.paymentMethod = ORDER_PAYMENT_METHOD.PAYOS;
    buyerCancelledOrder.subtotal = subtotal;
    buyerCancelledOrder.shippingFee = shippingFee;
    buyerCancelledOrder.total = total;
    buyerCancelledOrder.items = updatedItems;
  }

  const coinAccountRepo = manager.getRepository(CoinAccount);
  const walletAccountRepo = manager.getRepository(WalletAccount);
  const walletCreditRepo = manager.getRepository(WalletTransaction);
  for (const account of [admin, buyer]) {
    if (!(await coinAccountRepo.findOneBy({ userId: account.id }))) {
      await coinAccountRepo.save(
        coinAccountRepo.create({
          userId: account.id,
          balance: 500_000,
        }),
      );
    }
    if (!(await walletAccountRepo.findOneBy({ userId: account.id }))) {
      const refundedOrder =
        account.id === buyer.id ? buyerCancelledOrder : undefined;
      const initialBalance = refundedOrder ? refundedOrder.total : 0;
      await walletAccountRepo.save(
        walletAccountRepo.create({
          userId: account.id,
          balance: initialBalance,
        }),
      );
      if (refundedOrder) {
        await walletCreditRepo.save(
          walletCreditRepo.create({
            type: WALLET_TRANSACTION_TYPE.CREDIT,
            userId: account.id,
            orderId: refundedOrder.id,
            paymentId: null,
            amount: refundedOrder.total,
            coinAmount: 0,
            reason: WALLET_CREDIT_REASON.ORDER_CANCELLED,
          }),
        );
      }
    }
  }

  await seedDemoDisputesAndFinance(manager, { users, shops, orders });

  const buyer2 = users[SEED_ACCOUNTS.findIndex((a) => a.key === 'buyer-2')];
  const buyer2Address = userAddresses.find(
    (address) => address.userId === buyer2?.id && address.isDefault,
  );
  if (buyer2 && buyer2Address && products[0]) {
    const existingCount = await manager
      .getRepository(Order)
      .countBy({ buyerId: buyer2.id });
    if (existingCount === 0) {
      const checkoutFactory = new CheckoutFactory(
        manager.getRepository(Checkout),
      );
      const checkoutOrderFactory = new CheckoutOrderFactory(
        manager.getRepository(CheckoutOrder),
      );
      const orderFactory = new OrderFactory(manager.getRepository(Order));
      const shop = shops[0];
      const sampleProduct = products[0];
      const address = {
        recipientName: buyer2Address.recipientName,
        phone: buyer2Address.phone,
        addressLine1: buyer2Address.addressLine,
        addressLine2: null,
        countryCode: 'VN',
        provinceId: buyer2Address.provinceId,
        provinceName: buyer2Address.provinceName,
        districtId: buyer2Address.districtId,
        districtName: buyer2Address.districtName,
        wardCode: buyer2Address.wardCode,
        wardName: buyer2Address.wardName,
        postalCode: null,
        deliveryInstructions: null,
      };
      const items = [
        {
          productId: sampleProduct.id,
          title: sampleProduct.title!,
          price: sampleProduct.price!,
          size: sampleProduct.size,
          condition: sampleProduct.condition!,
          coverUrl: `${process.env.STORAGE_PUBLIC_BASE_URL?.replace(/\/+$/, '')}/seed/products/${SEED_CATEGORIES[0].photo}-0.jpg`,
          shippingPackage: sampleProduct.shippingPackage,
        },
      ];
      for (let i = 0; i < 5; i++) {
        const ts = new Date(Date.now() - (i + 1) * 3_600_000);
        const checkout = await checkoutFactory.create({
          buyerId: buyer2.id,
          requestId: randomUUID(),
          addressId: buyer2Address.id,
          address,
          requestedProductIds: [sampleProduct.id],
          status: CHECKOUT_STATUS.COMPLETED,
          expiresAt: null,
          removedItems: [],
        });
        const checkoutOrder = await checkoutOrderFactory.create({
          checkoutId: checkout.id,
          shopId: shop.id,
          address,
          items,
          subtotal: sampleProduct.price!,
          shippingFee: 30_000,
        });
        const cancelledOrder = await orderFactory.create({
          checkoutId: checkout.id,
          checkoutOrderId: checkoutOrder.id,
          paymentMethod: ORDER_PAYMENT_METHOD.COD,
          buyerId: buyer2.id,
          shopId: shop.id,
          shopName: shop.name,
          status: ORDER_STATUS.CANCELLED,
          subtotal: sampleProduct.price!,
          shippingFee: 30_000,
          total: sampleProduct.price! + 30_000,
          sellerConfirmBy: ts,
          address,
          items,
        });
        await manager.getRepository(OrderEvent).save({
          orderId: cancelledOrder.id,
          action: ORDER_EVENT_ACTION.BUYER_CANCELLED,
          actorId: buyer2.id,
          reason: 'Buyer changed their mind',
          createdAt: ts,
        });
      }
    }
  }

  const cartItems: CartItem[] = [...adminCartItems, ...buyerCartItems];

  await seedViolationReports(manager, { users, products });
  await seedWalletOrderDebits(manager, { users, orders });
  await spreadSeedOrderDates(manager, orders);

  return {
    users,
    shops,
    categories,
    products,
    userAddresses,
    pickupLocations,
    cartItems,
    orders,
    wishlist,
    follows,
    conversations,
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
    { shop: shops[0], shopIndex: 0, catIndex: 0, status: ORDER_STATUS.PENDING },
    {
      shop: shops[0],
      shopIndex: 0,
      catIndex: 1,
      status: ORDER_STATUS.PREPARING,
    },
    {
      shop: shops[0],
      shopIndex: 0,
      catIndex: 2,
      status: ORDER_STATUS.SHIPPING,
    },
    {
      shop: shops[0],
      shopIndex: 0,
      catIndex: 3,
      status: ORDER_STATUS.DELIVERED,
    },
  ];
  for (const { shop, shopIndex, catIndex, status } of orderFixtures) {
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
    const item = SEED_CATEGORIES[catIndex];
    const accepted = status !== ORDER_STATUS.PENDING;
    const delivered = status === ORDER_STATUS.DELIVERED;
    const inTransit = status === ORDER_STATUS.SHIPPING || delivered;
    const product = await productFactory.create({
      categoryId: categories[catIndex].id,
      shopId: shop.id,
      title: item.title,
      description: item.description,
      color: item.color,
      size: item.size,
      brand: item.brand ?? null,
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
      uploadedById: users[shopIndex + 2].id,
      storageKey: `seed/products/${item.photo}-order-${catIndex}-${status}.jpg`,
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
        coverUrl: `${process.env.STORAGE_PUBLIC_BASE_URL?.replace(/\/+$/, '')}/seed/products/${item.photo}-order-${catIndex}-${status}.jpg`,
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
      handoverBy: accepted
        ? new Date(now.getTime() + ORDER_POLICY.HANDOVER_WINDOW_MS)
        : null,
      deliveryObservedAt: delivered ? now : null,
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
        actorId: users[shopIndex + 2].id,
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
        deliveryEvidence: delivered ? SEED_DELIVERY_PROOF_URL : null,
      });
      await manager.getRepository(OrderEvent).save({
        orderId: order.id,
        action: ORDER_EVENT_ACTION.SHIPPING,
        actorId: null,
        reason: null,
      });
      if (delivered) {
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
      brand: item.brand ?? null,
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
    if (isCancelled) {
      await manager.getRepository(OrderEvent).save({
        orderId: order.id,
        action: ORDER_EVENT_ACTION.BUYER_CANCELLED,
        actorId: buyer.id,
        reason: 'Buyer changed their mind',
        createdAt: ts,
      });
    } else {
      await manager.getRepository(Order).update(order.id, {
        deliveryObservedAt: ts,
        disputeDeadlineAt: new Date(
          ts.getTime() + ORDER_POLICY.DISPUTE_WINDOW_MS,
        ),
      });
      await manager.getRepository(OrderEvent).save({
        orderId: order.id,
        action: ORDER_EVENT_ACTION.RECEIPT_CONFIRMED,
        actorId: buyer.id,
        reason: null,
        createdAt: ts,
      });
    }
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
      reviewerIndex: 0, // Seed Admin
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
      reviewerIndex: 5, // Second Story (Staff)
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
      reviewerIndex: 0, // Seed Admin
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
      reviewerIndex: 5, // Second Story (Staff)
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
  const mediaFactory = new MediaFactory(manager.getRepository(Media));
  const linkFactory = new ProductMediaFactory(
    manager.getRepository(ProductMedia),
  );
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
      const reviewConditions = [
        ProductCondition.GOOD,
        ProductCondition.EXCELLENT,
        ProductCondition.PRISTINE,
        ProductCondition.FAIR,
      ];
      const reviewClothingSizes = ['S', 'M', 'L', 'XL'];
      const reviewFootwearSizes = ['EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42'];
      const reviewSize =
        seedCat.size === 'One size'
          ? seedCat.size
          : seedCat.slug === 'footwear'
            ? reviewFootwearSizes[
                (Math.max(0, reviewFootwearSizes.indexOf(seedCat.size)) +
                  reviewIndex) %
                  reviewFootwearSizes.length
              ]
            : reviewClothingSizes[
                (Math.max(0, reviewClothingSizes.indexOf(seedCat.size)) +
                  reviewIndex) %
                  reviewClothingSizes.length
              ];
      const reviewPrefixes = [
        'Vintage',
        'Pre-loved',
        'Relaxed',
        'Everyday',
        'Minimal',
        'Refined',
      ];
      const reviewPrefix =
        reviewPrefixes[(shopIndex + reviewIndex) % reviewPrefixes.length];
      const reviewTitle = seedCat.title
        .toLowerCase()
        .startsWith(reviewPrefix.toLowerCase())
        ? seedCat.title
        : `${reviewPrefix} ${seedCat.title.charAt(0).toLowerCase()}${seedCat.title.slice(1)}`;
      const product = await productFactory.create({
        categoryId: category.id,
        shopId: shop.id,
        title: reviewTitle,
        description: seedCat.description,
        color: seedCat.color,
        size: reviewSize,
        brand: seedCat.brand ?? null,
        measurements: seedCat.measurements,
        status: ProductStatus.SOLD,
        condition:
          reviewConditions[(shopIndex + reviewIndex) % reviewConditions.length],
        price: subtotal,
      });
      const storageKey = `seed/products/${seedCat.photo}-${catIndex}.jpg`;
      const existingMedia = await manager
        .getRepository(Media)
        .findOneBy({ storageKey });
      const media =
        existingMedia ??
        (await mediaFactory.create({
          uploadedById: users[shopIndex + 2]?.id ?? users[0].id,
          storageKey,
          sizeBytes: seedCat.sizeBytes,
        }));
      await linkFactory.create({
        mediaId: media.id,
        productId: product.id,
        role: MediaRole.COVER,
        angle: 'FRONT',
        sortOrder: 0,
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
        deliveryObservedAt: now,
      });
      await manager.getRepository(Order).update(order.id, {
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
          deliveryEvidence: SEED_DELIVERY_PROOF_URL,
        });
      }

      await manager.getRepository(ShopRating).save({
        buyerId: reviewer.id,
        shopId: shop.id,
        orderId: order.id,
        stars: copy.stars,
        comment: copy.comment,
        mediaIds: [],
        reply: copy.reply,
      });
    }
  }
}

async function seedDemoDisputesAndFinance(
  manager: EntityManager,
  {
    users,
    shops,
    orders,
  }: {
    users: User[];
    shops: Shop[];
    orders: Order[];
  },
) {
  const admin = users[0];
  const buyer = users[1];
  const now = new Date();
  const dayMs = 86_400_000;

  const bankSpecs = [
    {
      bankCode: 'VCB',
      accountNumber: '0071001234567',
      accountName: 'SECOND STORY DEMO',
    },
    {
      bankCode: 'MB',
      accountNumber: '0987654321001',
      accountName: 'THE VINTAGE EDIT DEMO',
    },
    {
      bankCode: 'TCB',
      accountNumber: '1903688899901',
      accountName: 'LITTLE WARDROBE DEMO',
    },
  ];

  const bankAccountRepo = manager.getRepository(ShopBankAccount);
  const orderRepo = manager.getRepository(Order);
  const paymentAttemptRepo = manager.getRepository(PaymentAttempt);
  const ledgerRepo = manager.getRepository(ShopLedgerEntry);
  const settlementRepo = manager.getRepository(ShopSettlement);
  const payoutRepo = manager.getRepository(ShopPayout);
  const disputeCaseRepo = manager.getRepository(DisputeCase);
  const disputeIssueRepo = manager.getRepository(DisputeIssue);
  const disputeMessageRepo = manager.getRepository(DisputeMessage);
  const disputeDecisionRepo = manager.getRepository(DisputeDecision);
  const disputeReturnRepo = manager.getRepository(DisputeReturn);
  const mediaRepo = manager.getRepository(Media);

  const ensureDisputeMedia = async (
    storageKey: string,
    uploadedById: string,
  ): Promise<string> => {
    const existing = await mediaRepo.findOneBy({ storageKey });
    if (existing) return existing.id;
    const saved = await mediaRepo.save(
      mediaRepo.create({
        uploadedById,
        storageKey,
        visibility: 'private',
        mediaType: MediaType.IMAGE,
        mimeType: 'image/jpeg',
        sizeBytes: 800_000,
        isAttached: true,
        retiredAt: null,
      }),
    );
    return saved.id;
  };

  for (const [shopIndex, shop] of shops.entries()) {
    const owner = users[shopIndex + 2] ?? admin;
    const bankSpec = bankSpecs[shopIndex % bankSpecs.length];
    const bankAccount = await bankAccountRepo.save(
      bankAccountRepo.create({
        shopId: shop.id,
        bankCode: bankSpec.bankCode,
        accountNumber: bankSpec.accountNumber,
        accountName: bankSpec.accountName,
        confirmedBy: owner.id,
        confirmedAt: now,
        isDefault: true,
        deletedAt: null,
      }),
    );

    const shopCompletedOrders = orders.filter(
      (o) => o.shopId === shop.id && o.status === ORDER_STATUS.COMPLETED,
    );

    // Reserve 3 completed orders of Second Story for live dispute/return cases,
    // 2 delivered orders of The Vintage Edit for Under review (ready to rule) & Overdue,
    // and 1 delivered order of Little Wardrobe for Under review waiting for seller reply.
    // Query delivered orders from DB because review-seeded delivered orders are not in the in-memory `orders` array.
    const disputeOrders =
      shopIndex === 0
        ? shopCompletedOrders.slice(0, 3)
        : shopIndex === 1
          ? await orderRepo.find({
              where: { shopId: shop.id, status: ORDER_STATUS.DELIVERED },
              order: { createdAt: 'DESC' },
              take: 2,
            })
          : shopIndex === 2
            ? await orderRepo.find({
                where: { shopId: shop.id, status: ORDER_STATUS.DELIVERED },
                order: { createdAt: 'DESC' },
                take: 1,
              })
            : [];
    const settledOrders =
      shopIndex === 0 ? shopCompletedOrders.slice(3) : shopCompletedOrders;

    let totalSettled = 0;
    for (const [orderIdx, order] of settledOrders.entries()) {
      const paymentAttempt = order.checkoutId
        ? await paymentAttemptRepo.save(
            paymentAttemptRepo.create({
              provider: PAYMENT_PROVIDER.PAYOS,
              checkoutId: order.checkoutId,
              buyerId: order.buyerId,
              requestId: randomUUID(),
              providerOrderCode: String(900000000 + shopIndex * 100 + orderIdx),
              amount: order.total,
              orders: [
                {
                  checkoutOrderId: order.checkoutOrderId ?? order.id,
                  shopId: order.shopId,
                  shopName: order.shopName,
                  subtotal: order.subtotal,
                  shippingFee: order.shippingFee,
                  coinDiscount: order.coinDiscount ?? 0,
                  address: order.address,
                  items: order.items,
                },
              ],
              state: PAYMENT_ATTEMPT_STATE.PAID,
              payUrl: null,
              providerTransId: `PAYOS-SEED-${shopIndex}-${orderIdx}`,
              providerStatus: PAYOS_STATUS.PAID,
              capturedAmount: order.total,
              nextQueryAt: order.createdAt ?? now,
              paidAt: order.createdAt ?? now,
            }),
          )
        : null;
      if (paymentAttempt) {
        order.paymentMethod = ORDER_PAYMENT_METHOD.PAYOS;
        order.paymentId = paymentAttempt.id;
        await orderRepo.update(order.id, {
          paymentMethod: ORDER_PAYMENT_METHOD.PAYOS,
          paymentId: paymentAttempt.id,
        });
      }
      const credit = await ledgerRepo.save(
        ledgerRepo.create({
          shopId: shop.id,
          orderId: order.id,
          collectionId: null,
          type: SHOP_LEDGER_ENTRY_TYPE.PAYOS_FUNDED_HELD,
          amount: order.subtotal,
          actorId: admin.id,
        }),
      );
      const netAmount = Math.max(1, Math.round(order.subtotal * 0.95));
      await settlementRepo.save(
        settlementRepo.create({
          orderId: order.id,
          shopId: shop.id,
          creditId: credit.id,
          amount: netAmount,
          refundDebit: 0,
        }),
      );
      totalSettled += netAmount;
    }

    if (shopIndex === 0 && totalSettled >= 500_000) {
      await payoutRepo.save(
        payoutRepo.create({
          shopId: shop.id,
          ownerId: owner.id,
          requestId: 'seed-payout-succeeded-0',
          status: PAYOUT_STATUS.SUCCEEDED,
          amount: 300_000,
          bankAccountId: bankAccount.id,
          recipientSnapshot: bankSpec,
          dueAt: new Date(now.getTime() - dayMs),
          processedAt: new Date(now.getTime() - dayMs),
          completedAt: new Date(now.getTime() - dayMs),
          bankReference: 'VCB-DEMO-20261220',
          bankTransferredAt: new Date(now.getTime() - dayMs),
          transferEvidence: SEED_DELIVERY_PROOF_URL,
          transferEvidenceMediaId: null,
          reason: null,
        }),
      );
    }

    if (shopIndex === 1 && totalSettled >= 500_000) {
      await payoutRepo.save(
        payoutRepo.create({
          shopId: shop.id,
          ownerId: owner.id,
          requestId: 'seed-payout-pending-1',
          status: PAYOUT_STATUS.PENDING,
          amount: 300_000,
          bankAccountId: bankAccount.id,
          recipientSnapshot: bankSpec,
          dueAt: new Date(now.getTime() + 2 * dayMs),
          processedAt: null,
          completedAt: null,
          bankReference: null,
          bankTransferredAt: null,
          transferEvidence: null,
          transferEvidenceMediaId: null,
          reason: null,
        }),
      );
    }

    for (const [caseIndex, disputeOrder] of disputeOrders.entries()) {
      const item = disputeOrder.items[0];
      if (!item) continue;

      const disputeOrderStatus =
        shopIndex === 0 && caseIndex === 1
          ? ORDER_STATUS.RETURNS
          : ORDER_STATUS.DISPUTE;
      await manager.getRepository(Order).update(disputeOrder.id, {
        status: disputeOrderStatus,
      });
      disputeOrder.status = disputeOrderStatus;

      const disputeCase = await disputeCaseRepo.save(
        disputeCaseRepo.create({
          orderId: disputeOrder.id,
          buyerId: disputeOrder.buyerId,
          shopId: shop.id,
          previousOrderStatus: ORDER_STATUS.DELIVERED,
          state: DISPUTE_CASE_STATE.OPEN,
        }),
      );

      const publicBase = (process.env.STORAGE_PUBLIC_BASE_URL ?? '').replace(
        /\/+$/,
        '',
      );
      const setDistinctOrderProduct = async (
        nextTitle: string,
        storageKey: string,
      ) => {
        const nextCoverUrl = publicBase
          ? `${publicBase}/${storageKey}`
          : item.coverUrl;
        const updatedItems = disputeOrder.items.map((entry, idx) =>
          idx === 0
            ? { ...entry, title: nextTitle, coverUrl: nextCoverUrl }
            : entry,
        );
        await manager.getRepository(Order).update(disputeOrder.id, {
          items: updatedItems,
        });
        await manager.getRepository(Product).update(item.productId, {
          title: nextTitle,
        });
        const targetMedia = await mediaRepo.findOneBy({ storageKey });
        if (targetMedia) {
          await manager
            .getRepository(ProductMedia)
            .update(
              { productId: item.productId, role: MediaRole.COVER },
              { mediaId: targetMedia.id },
            );
        }
        disputeOrder.items = updatedItems;
      };

      if (shopIndex === 1 && caseIndex === 0) {
        const missingLacesMediaId = await ensureDisputeMedia(
          'seed/disputes/missing-sneaker-laces.jpg',
          disputeOrder.buyerId,
        );
        const issue = await disputeIssueRepo.save(
          disputeIssueRepo.create({
            caseId: disputeCase.id,
            productId: item.productId,
            kind: DISPUTE_KIND.MISSING_ITEM,
            description:
              'The original shoelaces shown in the listing photos were missing from the sneaker box.',
            mediaIds: [missingLacesMediaId],
            status: DISPUTE_ISSUE_STATE.ACTIVE,
            sellerRespondBy: new Date(now.getTime() + dayMs),
            reviewDueAt: new Date(now.getTime() + 3 * dayMs),
            maxReviewDueAt: new Date(now.getTime() + 5 * dayMs),
            extendedAt: null,
            extensionReason: null,
            reviewOverdue: false,
          }),
        );
        await disputeMessageRepo.save([
          disputeMessageRepo.create({
            issueId: issue.id,
            actorId: disputeOrder.buyerId,
            party: DISPUTE_PARTY.BUYER,
            text: 'Checked the entire box twice, both sneakers arrived with no shoelaces included.',
            mediaIds: [],
          }),
          disputeMessageRepo.create({
            issueId: issue.id,
            actorId: owner.id,
            party: DISPUTE_PARTY.SELLER,
            text: 'We double-checked our packing desk and found the shoelaces left behind. Happy to support a refund.',
            mediaIds: [],
          }),
        ]);
        continue;
      }

      if (shopIndex === 1 && caseIndex === 1) {
        await setDistinctOrderProduct(
          'Pre-loved indigo selvedge denim jacket',
          'seed/products/demo-10-front.jpg',
        );
        const jammedZipperMediaId = await ensureDisputeMedia(
          'seed/disputes/jammed-zipper-hem.jpg',
          disputeOrder.buyerId,
        );
        const issue = await disputeIssueRepo.save(
          disputeIssueRepo.create({
            caseId: disputeCase.id,
            productId: item.productId,
            kind: DISPUTE_KIND.NOT_AS_DESCRIBED,
            description:
              'Zipper jams halfway and hem stitching is coming loose, not disclosed in listing.',
            mediaIds: [jammedZipperMediaId],
            status: DISPUTE_ISSUE_STATE.ACTIVE,
            sellerRespondBy: new Date(now.getTime() - 3 * dayMs),
            reviewDueAt: new Date(now.getTime() - dayMs),
            maxReviewDueAt: new Date(now.getTime() + dayMs),
            extendedAt: null,
            extensionReason: null,
            reviewOverdue: true,
          }),
        );
        await disputeMessageRepo.save(
          disputeMessageRepo.create({
            issueId: issue.id,
            actorId: disputeOrder.buyerId,
            party: DISPUTE_PARTY.BUYER,
            text: 'Attached photos of the stuck zipper; waiting on seller response.',
            mediaIds: [],
          }),
        );
        continue;
      }

      if (shopIndex === 2 && caseIndex === 0) {
        await setDistinctOrderProduct(
          'Vintage camel cotton trench coat',
          'seed/products/demo-07-front.jpg',
        );
        const wrongCardiganMediaId = await ensureDisputeMedia(
          'seed/disputes/wrong-item-cardigan.jpg',
          disputeOrder.buyerId,
        );
        await disputeIssueRepo.save(
          disputeIssueRepo.create({
            caseId: disputeCase.id,
            productId: item.productId,
            kind: DISPUTE_KIND.WRONG_ITEM,
            description:
              'Received a navy cardigan instead of the camel trench coat ordered.',
            mediaIds: [wrongCardiganMediaId],
            status: DISPUTE_ISSUE_STATE.ACTIVE,
            sellerRespondBy: new Date(now.getTime() + dayMs),
            reviewDueAt: new Date(now.getTime() + 3 * dayMs),
            maxReviewDueAt: new Date(now.getTime() + 5 * dayMs),
            extendedAt: null,
            extensionReason: null,
            reviewOverdue: false,
          }),
        );
        continue;
      }

      if (caseIndex === 0) {
        await setDistinctOrderProduct(
          'Vintage sage linen button-down shirt',
          'seed/products/demo-01-front.jpg',
        );

        const cuffStainMediaId = await ensureDisputeMedia(
          'seed/disputes/cuff-stain.jpg',
          buyer.id,
        );
        const issue = await disputeIssueRepo.save(
          disputeIssueRepo.create({
            caseId: disputeCase.id,
            productId: item.productId,
            kind: DISPUTE_KIND.NOT_AS_DESCRIBED,
            description:
              'Cuff has a faint stain that was not disclosed in the listing photos.',
            mediaIds: [cuffStainMediaId],
            status: DISPUTE_ISSUE_STATE.ACTIVE,
            sellerRespondBy: new Date(now.getTime() + dayMs),
            reviewDueAt: new Date(now.getTime() + 3 * dayMs),
            maxReviewDueAt: new Date(now.getTime() + 5 * dayMs),
            extendedAt: null,
            extensionReason: null,
            reviewOverdue: false,
          }),
        );
        await disputeMessageRepo.save([
          disputeMessageRepo.create({
            issueId: issue.id,
            actorId: buyer.id,
            party: DISPUTE_PARTY.BUYER,
            text: 'I noticed a small stain on the sleeve right after unboxing.',
            mediaIds: [],
          }),
          disputeMessageRepo.create({
            issueId: issue.id,
            actorId: owner.id,
            party: DISPUTE_PARTY.SELLER,
            text: 'Sorry about that! We can support a return or partial refund.',
            mediaIds: [],
          }),
        ]);
      } else if (caseIndex === 1) {
        const wrongSizeMediaId = await ensureDisputeMedia(
          'seed/disputes/wrong-size-tag.jpg',
          buyer.id,
        );
        const issue = await disputeIssueRepo.save(
          disputeIssueRepo.create({
            caseId: disputeCase.id,
            productId: item.productId,
            kind: DISPUTE_KIND.WRONG_ITEM,
            description:
              'Received size S instead of the size M listed on the product page.',
            mediaIds: [wrongSizeMediaId],
            status: DISPUTE_ISSUE_STATE.AWAITING_EXECUTION,
            sellerRespondBy: new Date(now.getTime() - dayMs),
            reviewDueAt: new Date(now.getTime() + 2 * dayMs),
            maxReviewDueAt: new Date(now.getTime() + 4 * dayMs),
            extendedAt: null,
            extensionReason: null,
            reviewOverdue: false,
          }),
        );
        const decision = await disputeDecisionRepo.save(
          disputeDecisionRepo.create({
            issueId: issue.id,
            actorId: admin.id,
            outcome: DISPUTE_DECISION_OUTCOME.REQUIRE_RETURN,
            responsibility: DISPUTE_RESPONSIBILITY.SELLER,
            reason:
              'Size tag in unboxing evidence does not match listing; return approved.',
            itemPrice: item.price,
            refundAmount: item.price,
            decidedAt: new Date(now.getTime() - dayMs),
            appealUntil: new Date(now.getTime() - 3_600_000),
            finalizedAt: now,
            finalOutcome: DISPUTE_DECISION_OUTCOME.REQUIRE_RETURN,
            finalRefundAmount: item.price,
            finalReason: 'Return shipment issued.',
            finalActorId: admin.id,
          }),
        );
        await disputeReturnRepo.save(
          disputeReturnRepo.create({
            decisionId: decision.id,
            orderId: disputeOrder.id,
            productId: item.productId,
            buyerId: buyer.id,
            shopId: shop.id,
            state: RETURN_STATE.AWAITING_HANDOVER,
            labelCode: 'RET-DEMO-01',
            ghnBookingShopId: null,
            ghnCanceledWaybillCode: null,
            labelIssuedBy: admin.id,
            instructions: RETURN_BOOKING_INSTRUCTIONS,
            handoverBy: new Date(now.getTime() + RETURN_POLICY.HANDOVER_MS),
            handoverAt: null,
            deliveredAt: null,
            readyAt: null,
          }),
        );
      } else if (caseIndex === 2) {
        await setDistinctOrderProduct(
          'Pre-loved oatmeal ribbed knit cardigan',
          'seed/products/demo-02-front.jpg',
        );
        const tornParcelMediaId = await ensureDisputeMedia(
          'seed/disputes/torn-outer-parcel.jpg',
          buyer.id,
        );
        const shopPackingMediaId = await ensureDisputeMedia(
          'seed/disputes/shop-packing-proof.jpg',
          owner.id,
        );
        const issue = await disputeIssueRepo.save(
          disputeIssueRepo.create({
            caseId: disputeCase.id,
            productId: item.productId,
            kind: DISPUTE_KIND.TRANSIT_DAMAGE,
            description:
              'Outer packaging had a tear on arrival; requesting review.',
            mediaIds: [tornParcelMediaId],
            status: DISPUTE_ISSUE_STATE.AWAITING_APPEAL,
            sellerRespondBy: new Date(now.getTime() - dayMs),
            reviewDueAt: new Date(now.getTime() + 2 * dayMs),
            maxReviewDueAt: new Date(now.getTime() + 4 * dayMs),
            extendedAt: null,
            extensionReason: null,
            reviewOverdue: false,
          }),
        );
        await disputeMessageRepo.save(
          disputeMessageRepo.create({
            issueId: issue.id,
            actorId: owner.id,
            party: DISPUTE_PARTY.SELLER,
            text: 'Attached our packing-desk photo taken right before courier pickup. The garment was double-wrapped in tissue and completely intact.',
            mediaIds: [shopPackingMediaId],
          }),
        );
        await disputeDecisionRepo.save(
          disputeDecisionRepo.create({
            issueId: issue.id,
            actorId: admin.id,
            outcome: DISPUTE_DECISION_OUTCOME.REJECT_CLAIM,
            responsibility: DISPUTE_RESPONSIBILITY.UNDETERMINED,
            reason:
              'Garment itself is intact; buyer may submit additional evidence within 2 business days.',
            itemPrice: item.price,
            refundAmount: null,
            decidedAt: now,
            appealUntil: new Date(now.getTime() + 2 * dayMs),
            finalizedAt: null,
            finalOutcome: null,
            finalRefundAmount: null,
            finalReason: null,
            finalActorId: null,
          }),
        );
      }
    }
  }
}

async function seedViolationReports(
  manager: EntityManager,
  ctx: { users: User[]; products: Product[] },
) {
  const reportRepo = manager.getRepository(ViolationReport);
  if ((await reportRepo.count()) > 0) return;

  const buyer = ctx.users.find((u) => u.email === 'buyer@demo.dev');
  const buyer2 = ctx.users.find((u) => u.email === 'buyer-2@demo.dev') ?? buyer;
  const activeProducts = ctx.products.filter(
    (p) => p.status === ProductStatus.ACTIVE,
  );
  if (!buyer || !buyer2 || activeProducts.length < 2) return;

  const firstProduct = activeProducts[0];
  const secondProduct = activeProducts[1];
  const thirdProduct = activeProducts[2] ?? firstProduct;

  const rows: Partial<ViolationReport>[] = [
    {
      reporterId: buyer.id,
      targetType: REPORT_TARGET.PRODUCT,
      targetId: firstProduct.id,
      target: {
        type: REPORT_TARGET.PRODUCT,
        id: firstProduct.id,
        shopId: firstProduct.shopId,
        label: firstProduct.title ?? 'Untitled listing',
        contextOrderId: null,
      },
      reason: REPORT_REASON.MISLEADING_CONTENT,
      description:
        'Listing photos appear heavily filtered and do not clearly show the fabric condition described.',
      mediaIds: [],
      status: REPORT_STATUS.OPEN,
    },
    {
      reporterId: buyer2.id,
      targetType: REPORT_TARGET.PRODUCT,
      targetId: secondProduct.id,
      target: {
        type: REPORT_TARGET.PRODUCT,
        id: secondProduct.id,
        shopId: secondProduct.shopId,
        label: secondProduct.title ?? 'Untitled listing',
        contextOrderId: null,
      },
      reason: REPORT_REASON.COUNTERFEIT,
      description:
        'Brand tag stitching looks inconsistent with authentic releases from this label.',
      mediaIds: [],
      status: REPORT_STATUS.OPEN,
    },
    {
      reporterId: buyer.id,
      targetType: REPORT_TARGET.PRODUCT,
      targetId: thirdProduct.id,
      target: {
        type: REPORT_TARGET.PRODUCT,
        id: thirdProduct.id,
        shopId: thirdProduct.shopId,
        label: thirdProduct.title ?? 'Untitled listing',
        contextOrderId: null,
      },
      reason: REPORT_REASON.OTHER,
      description:
        'Duplicate listing suspected; buyer asked admin to verify whether the item is already sold.',
      mediaIds: [],
      status: REPORT_STATUS.OPEN,
    },
  ];

  await reportRepo.save(rows.map((row) => reportRepo.create(row)));
}

async function seedWalletOrderDebits(
  manager: EntityManager,
  ctx: { users: User[]; orders: Order[] },
) {
  const buyer = ctx.users.find((u) => u.email === 'buyer@demo.dev');
  if (!buyer) return;
  const walletAccountRepo = manager.getRepository(WalletAccount);
  const walletTxRepo = manager.getRepository(WalletTransaction);
  const orderRepo = manager.getRepository(Order);
  const account = await walletAccountRepo.findOneBy({ userId: buyer.id });
  if (!account || account.balance <= 0) return;

  const candidates = ctx.orders
    .filter(
      (o) =>
        o.buyerId === buyer.id &&
        o.paymentMethod === ORDER_PAYMENT_METHOD.COD &&
        !o.walletDebitId &&
        (o.status === ORDER_STATUS.PREPARING ||
          o.status === ORDER_STATUS.SHIPPING),
    )
    .slice(0, 2);

  let remaining = account.balance;
  for (const order of candidates) {
    if (remaining < order.total) break;
    const debit = await walletTxRepo.save(
      walletTxRepo.create({
        type: 'DEBIT',
        userId: buyer.id,
        orderId: order.id,
        checkoutId: order.checkoutId,
        amount: order.total,
        coinAmount: 0,
        reason: null,
        orders: [
          {
            checkoutOrderId: order.checkoutOrderId ?? order.id,
            shopId: order.shopId,
            shopName: order.shopName,
            subtotal: order.subtotal,
            shippingFee: order.shippingFee,
            coinDiscount: order.coinDiscount ?? 0,
            address: order.address,
            items: order.items,
          },
        ],
      }),
    );
    order.paymentMethod = ORDER_PAYMENT_METHOD.WALLET;
    order.walletDebitId = debit.id;
    await orderRepo.update(order.id, {
      paymentMethod: ORDER_PAYMENT_METHOD.WALLET,
      walletDebitId: debit.id,
    });
    remaining -= order.total;
  }
  if (remaining !== account.balance) {
    await walletAccountRepo.update(account.id, { balance: remaining });
  }
}

async function spreadSeedOrderDates(manager: EntityManager, orders: Order[]) {
  if (orders.length <= 1) return;
  const orderRepo = manager.getRepository(Order);
  const now = Date.now();
  const hourMs = 60 * 60 * 1000;
  const dayMs = 24 * hourMs;
  for (let i = 0; i < orders.length; i++) {
    const daysAgo = Math.floor((i * 27) / Math.max(orders.length - 1, 1));
    const createdAt = new Date(now - daysAgo * dayMs - (i % 8) * hourMs);
    await orderRepo.update(orders[i].id, {
      createdAt,
      updatedAt: createdAt,
    });
  }
}
