import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';

import {
  EntityManager,
  In,
  LessThanOrEqual,
  MoreThan,
  Not,
  Repository,
} from 'typeorm';

import { resolveShippingPackage } from '@/common/schemas/shipping-package.schema';
import { CartService } from '@/modules/cart';
import { CartItem } from '@/modules/cart/entities';
import { CartAvailability } from '@/modules/cart/enums/cart-availability.enum';
import { CoinService } from '@/modules/coins/coin.service';
import { PAYMENT_ATTEMPT_STATE } from '@/modules/payment/constants/payment.constant';
import { PaymentAttempt } from '@/modules/payment/entities';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { Shop } from '@/modules/shop/entities';
import { UserAddress } from '@/modules/user-address/entities';
import { User } from '@/modules/user/entities';

import {
  CHECKOUT_EXPIRE_BATCH_SIZE,
  CHECKOUT_HOLD_SECONDS,
  CHECKOUT_REMOVAL_REASON,
  CHECKOUT_STATUS,
} from './constants/checkout.constant';
import { CheckoutOrder } from './entities/checkout-order.entity';
import { Checkout } from './entities/checkout.entity';
import {
  type CheckoutAddress,
  type CreateCheckoutInput,
  type SelectCheckoutCoinsInput,
  toCheckoutResponse,
} from './schemas/checkout.schema';

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);
  private running = false;

  constructor(
    @InjectRepository(Checkout)
    private readonly checkoutRepository: Repository<Checkout>,
    private readonly cartService: CartService,
    private readonly coinService: CoinService,
  ) {}

  @Interval(30_000)
  async run() {
    if (this.running) return;
    this.running = true;
    try {
      await this.expire();
    } catch {
      this.logger.error('Checkout expiry scan failed; retry required');
    } finally {
      this.running = false;
    }
  }

  async create(buyerId: string, input: CreateCheckoutInput) {
    return this.checkoutRepository.manager.transaction(async (manager) => {
      await manager.findOne(User, {
        where: { id: buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const productIds = [...input.productIds].sort();
      await this.expireBuyerAndProducts(manager, buyerId, productIds);
      const previous = await manager.findOneBy(Checkout, {
        buyerId,
        requestId: input.requestId,
      });
      if (previous) {
        const replaySelectionHasChanged =
          previous.addressId !== input.addressId ||
          JSON.stringify(previous.requestedProductIds) !==
            JSON.stringify(productIds);
        if (replaySelectionHasChanged) {
          throw new ConflictException(
            'Request ID was already used with a different selection or address',
          );
        }
        return toCheckoutResponse(
          previous,
          await this.loadOrders(manager, previous.id),
        );
      }

      const active = await manager.findOne(Checkout, {
        where: { buyerId, status: CHECKOUT_STATUS.HELD },
        order: { createdAt: 'DESC', id: 'DESC' },
        lock: { mode: 'pessimistic_write' },
      });
      if (active) {
        throw new ConflictException({
          statusCode: 409,
          message:
            'Resume or cancel your current checkout before starting another',
          code: 'ACTIVE_CHECKOUT_EXISTS',
          checkoutId: active.id,
        });
      }

      const snapshot = await this.snapshotAddress(
        manager,
        buyerId,
        input.addressId,
      );
      const products = await manager.find(Product, {
        where: { id: In(productIds) },
        order: { id: 'ASC' },
        lock: { mode: 'pessimistic_write' },
      });
      const cartView = await this.cartService.findMine(buyerId, manager);
      const checkout = manager.create(Checkout, {
        buyerId,
        requestId: input.requestId,
        addressId: input.addressId,
        requestedProductIds: productIds,
        address: snapshot,
        status: CHECKOUT_STATUS.HELD,
        expiresAt: new Date(Date.now() + CHECKOUT_HOLD_SECONDS * 1000),
        holdSeconds: CHECKOUT_HOLD_SECONDS,
        removedItems: [],
      });
      const { orders: orderList, shopNames } = this.buildOrderGroups(
        manager,
        checkout,
        products,
        cartView,
        snapshot,
      );
      if (!orderList.length) {
        throw new ConflictException('No available items to checkout');
      }
      await manager.save(checkout);
      for (const order of orderList) {
        order.checkoutId = checkout.id;
      }
      await manager.save(orderList);
      const allProductIds = orderList.flatMap((o) =>
        o.items.map((i) => i.productId),
      );
      if (allProductIds.length > 0) {
        await manager.update(
          Product,
          {
            id: In(allProductIds),
            status: ProductStatus.ACTIVE,
          },
          {
            status: ProductStatus.HELD,
            reservationId: checkout.id,
            heldUntil: checkout.expiresAt,
          },
        );
      }
      if (checkout.removedItems.length) {
        await manager.delete(CartItem, {
          userId: buyerId,
          productId: In(checkout.removedItems.map((i) => i.productId)),
        });
      }
      for (const order of orderList) {
        order.shop = { name: shopNames.get(order.shopId) ?? '' } as Shop;
      }
      orderList.sort((a, b) => a.id.localeCompare(b.id));
      return toCheckoutResponse(checkout, orderList);
    });
  }

  private buildOrderGroups(
    manager: EntityManager,
    checkout: Checkout,
    products: Product[],
    cartView: Awaited<ReturnType<CartService['findMine']>>,
    snapshot: CheckoutAddress,
  ) {
    const saved = new Map(
      cartView.groups.flatMap((g) =>
        g.items.map(
          (item) => [item.productId, { item, shop: g.shop }] as const,
        ),
      ),
    );
    const productsById = new Map(products.map((p) => [p.id, p]));
    const groups = new Map<string, CheckoutOrder>();
    const shopNames = new Map<string, string>();
    for (const productId of checkout.requestedProductIds) {
      const cartEntry = saved.get(productId);
      const product = cartEntry?.item.product;
      const cartEntryIsUnavailable =
        !cartEntry ||
        cartEntry.item.availability !== CartAvailability.AVAILABLE ||
        !product ||
        !cartEntry.shop;
      if (cartEntryIsUnavailable) {
        checkout.removedItems.push({
          productId,
          reason:
            cartEntry?.item.availability ?? CHECKOUT_REMOVAL_REASON.NOT_IN_CART,
        });
        continue;
      }
      const row = productsById.get(productId)!;
      if (row.reservationId) {
        throw new ConflictException('Product reservation is inconsistent');
      }
      let order = groups.get(cartEntry.shop.id);
      if (!order) {
        order = manager.create(CheckoutOrder, {
          shopId: cartEntry.shop.id,
          address: snapshot,
          items: [],
          subtotal: 0,
          shippingFee: null,
        });
        groups.set(cartEntry.shop.id, order);
        shopNames.set(cartEntry.shop.id, cartEntry.shop.name);
      }
      order.items.push({
        shippingPackage: row.shippingPackage
          ? resolveShippingPackage(row.shippingPackage)
          : null,
        productId,
        title: product.title,
        price: product.price,
        size: product.size,
        color: product.color,
        condition: product.condition,
        coverUrl: product.coverUrl,
      });
      order.subtotal += product.price;
    }
    return { orders: Array.from(groups.values()), shopNames };
  }

  private async snapshotAddress(
    manager: EntityManager,
    buyerId: string,
    addressId: string,
  ): Promise<CheckoutAddress> {
    const address = await manager.findOneByOrFail(UserAddress, {
      id: addressId,
      userId: buyerId,
    });
    return {
      recipientName: address.recipientName,
      phone: address.phone,
      addressLine1: address.addressLine,
      addressLine2: null,
      countryCode: 'VN',
      provinceId: address.provinceId,
      provinceName: address.provinceName,
      districtId: address.districtId,
      districtName: address.districtName,
      wardCode: address.wardCode,
      wardName: address.wardName,
      postalCode: null,
      deliveryInstructions: null,
    };
  }

  private async assertNoActivePayment(
    manager: EntityManager,
    checkoutId: string,
    message: string,
  ) {
    const hasActiveAttempt = await manager.existsBy(PaymentAttempt, {
      checkoutId,
      state: Not(
        In([PAYMENT_ATTEMPT_STATE.FAILED, PAYMENT_ATTEMPT_STATE.REFUNDED]),
      ),
    });
    if (hasActiveAttempt) throw new ConflictException(message);
  }

  async changeAddress(buyerId: string, id: string, addressId: string) {
    return this.checkoutRepository.manager.transaction(async (manager) => {
      const checkout = await manager.findOneOrFail(Checkout, {
        where: { id, buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const now = new Date();
      if (
        checkout.status !== CHECKOUT_STATUS.HELD ||
        !checkout.expiresAt ||
        checkout.expiresAt <= now
      )
        throw new ConflictException('An active checkout is required');

      await this.assertNoActivePayment(
        manager,
        id,
        'Resolve the current payment before changing the delivery address',
      );

      const address = await this.snapshotAddress(manager, buyerId, addressId);
      const orders = await this.loadOrders(manager, id);
      // Keep the original addressId for idempotent checkout creation requests.
      checkout.address = { ...address, savedAddressId: addressId };
      await manager.save(checkout);
      for (const order of orders) {
        order.address = address;
        order.shippingFee = null;
      }
      await manager.save(orders);
      return toCheckoutResponse(checkout, orders);
    });
  }

  async selectCoins(
    buyerId: string,
    id: string,
    input: SelectCheckoutCoinsInput,
  ) {
    return this.checkoutRepository.manager.transaction(async (manager) => {
      await manager.findOne(User, {
        where: { id: buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const now = new Date();
      const checkout = await manager.findOneOrFail(Checkout, {
        where: { id, buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        checkout.status === CHECKOUT_STATUS.HELD &&
        checkout.expiresAt &&
        checkout.expiresAt <= now
      ) {
        await this.release(manager, checkout, CHECKOUT_STATUS.EXPIRED);
      }
      if (
        checkout.status !== CHECKOUT_STATUS.HELD ||
        !checkout.expiresAt ||
        checkout.expiresAt <= now
      ) {
        throw new ConflictException('An active checkout is required');
      }
      await this.assertNoActivePayment(
        manager,
        id,
        'Resolve payment reservations before changing coins',
      );
      const orders = await this.loadOrders(manager, id);
      await this.coinService.reserveCheckoutCoins(
        manager,
        {
          ...checkout,
          subtotal: orders.reduce((sum, row) => sum + row.subtotal, 0),
        },
        input.amount,
        now,
      );
      checkout.coinDiscount = input.amount;
      await manager.save(checkout);
      return toCheckoutResponse(checkout, orders);
    });
  }

  async findActive(buyerId: string) {
    const checkout = await this.checkoutRepository.findOne({
      where: {
        buyerId,
        status: CHECKOUT_STATUS.HELD,
        expiresAt: MoreThan(new Date()),
      },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    if (!checkout) return null;
    return toCheckoutResponse(
      checkout,
      await this.loadOrders(this.checkoutRepository.manager, checkout.id),
    );
  }

  async findMine(buyerId: string, id: string) {
    const checkout = await this.checkoutRepository.findOneByOrFail({
      id,
      buyerId,
    });
    return toCheckoutResponse(
      checkout,
      await this.loadOrders(this.checkoutRepository.manager, checkout.id),
    );
  }

  async cancel(buyerId: string, id: string) {
    return this.checkoutRepository.manager.transaction(async (manager) => {
      const checkout = await manager.findOneOrFail(Checkout, {
        where: { id, buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const now = new Date();
      if (checkout.status === CHECKOUT_STATUS.HELD) {
        const expired = checkout.expiresAt && checkout.expiresAt <= now;
        if (!expired) {
          await this.assertNoActivePayment(
            manager,
            id,
            'Cancel or resolve the current payment before releasing this checkout',
          );
        }
        await this.release(
          manager,
          checkout,
          expired ? CHECKOUT_STATUS.EXPIRED : CHECKOUT_STATUS.CANCELLED,
        );
      }
      return toCheckoutResponse(
        checkout,
        await this.loadOrders(manager, checkout.id),
      );
    });
  }

  async expire() {
    const due = await this.checkoutRepository.find({
      select: { id: true },
      where: {
        status: CHECKOUT_STATUS.HELD,
        expiresAt: LessThanOrEqual(new Date()),
      },
      order: { expiresAt: 'ASC', id: 'ASC' },
      take: CHECKOUT_EXPIRE_BATCH_SIZE,
    });
    for (const item of due) {
      try {
        await this.checkoutRepository.manager.transaction(async (manager) => {
          const checkout = await manager.findOne(Checkout, {
            where: { id: item.id },
            lock: { mode: 'pessimistic_write' },
          });
          const now = new Date();
          if (
            checkout?.status === CHECKOUT_STATUS.HELD &&
            checkout.expiresAt &&
            checkout.expiresAt <= now
          ) {
            await this.release(manager, checkout, CHECKOUT_STATUS.EXPIRED);
          }
        });
      } catch {
        this.logger.warn({
          checkoutId: item.id,
          message: 'Checkout expiry rolled back; retry on next scan',
        });
      }
    }
  }

  private async expireBuyerAndProducts(
    manager: EntityManager,
    buyerId: string,
    productIds: string[],
  ) {
    const now = new Date();
    const expired = await manager
      .createQueryBuilder(Checkout, 'checkout')
      .where('checkout.status = :status AND checkout.expiresAt <= :now', {
        status: CHECKOUT_STATUS.HELD,
        now,
      })
      .andWhere(
        productIds.length > 0
          ? '(checkout.buyerId = :buyerId OR EXISTS (SELECT 1 FROM products p WHERE p."reservationId" = checkout.id AND p.id IN (:...productIds)))'
          : 'checkout.buyerId = :buyerId',
        { buyerId, productIds },
      )
      .orderBy('checkout.id', 'ASC')
      .setLock('pessimistic_write')
      .getMany();
    for (const checkout of expired) {
      await this.release(manager, checkout, CHECKOUT_STATUS.EXPIRED);
    }
  }

  private async release(
    manager: EntityManager,
    checkout: Checkout,
    status: typeof CHECKOUT_STATUS.EXPIRED | typeof CHECKOUT_STATUS.CANCELLED,
  ) {
    await manager.update(
      Product,
      { reservationId: checkout.id, status: ProductStatus.HELD },
      { status: ProductStatus.ACTIVE, heldUntil: null, reservationId: null },
    );
    await this.coinService.releaseCheckoutCoins(manager, checkout);
    checkout.status = status;
    await manager.save(checkout);
  }

  private loadOrders(manager: EntityManager, checkoutId: string) {
    return manager.find(CheckoutOrder, {
      where: { checkoutId },
      relations: { shop: true },
      order: { id: 'ASC' },
    });
  }
}
