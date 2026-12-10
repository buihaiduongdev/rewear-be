import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { MONEY_CURRENCY } from '@/common/constants/money.constant';
import { ShippingService } from '@/infrastructure/shipping';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { buildCarrierQuoteInput } from '@/modules/shipment/schemas/shipment.schema';

import { CHECKOUT_STATUS } from './constants/checkout.constant';
import {
  SHIPPING_QUOTE_CACHE_TTL_MS,
  SHIPPING_QUOTE_CARRIER,
  SHIPPING_QUOTE_REASON,
  SHIPPING_QUOTE_STATUS,
} from './constants/shipping-quote.constant';
import { CheckoutOrder } from './entities/checkout-order.entity';
import { Checkout } from './entities/checkout.entity';
import {
  type QuoteOrder,
  quoteReasonSchema,
  type ShippingQuoteResult,
} from './schemas/shipping-quote.schema';

type CheckoutOrderWithPickup = CheckoutOrder & {
  pickup?: PickupLocation | null;
};

type CachedQuote = {
  expiresAt: number;
  value: ShippingQuoteResult & { quotedAddress: Checkout['address'] };
};

@Injectable()
export class ShippingQuoteService {
  private readonly quoteCache = new Map<string, CachedQuote>();

  constructor(
    @InjectRepository(Checkout)
    private readonly checkoutRepository: Repository<Checkout>,
    private readonly carrier: ShippingService,
  ) {}

  clearCache(checkoutId?: string) {
    if (!checkoutId) {
      this.quoteCache.clear();
      return;
    }
    for (const key of this.quoteCache.keys()) {
      if (key.startsWith(`${checkoutId}:`)) {
        this.quoteCache.delete(key);
      }
    }
  }

  async refresh(
    buyerId: string,
    checkoutId: string,
  ): Promise<ShippingQuoteResult & { quotedAddress: Checkout['address'] }> {
    const now = new Date();
    const checkout = (await this.checkoutRepository
      .createQueryBuilder('checkout')
      .leftJoinAndMapMany(
        'checkout.orders',
        CheckoutOrder,
        'checkoutOrder',
        'checkoutOrder.checkoutId = checkout.id',
      )
      .leftJoinAndMapOne(
        'checkoutOrder.pickup',
        PickupLocation,
        'pickup',
        'pickup.shopId = checkoutOrder.shopId',
      )
      .where('checkout.id = :checkoutId AND checkout.buyerId = :buyerId', {
        checkoutId,
        buyerId,
      })
      .orderBy('checkoutOrder.id', 'ASC')
      .getOneOrFail()) as Checkout & { orders: CheckoutOrderWithPickup[] };
    this.assertActive(checkout, now);

    const cacheKey = this.buildCacheKey(checkout);
    const cached = this.quoteCache.get(cacheKey);
    if (cached && cached.expiresAt > now.getTime()) {
      return cached.value;
    }

    const orders = checkout.orders ?? [];
    const signal = AbortSignal.timeout(8000);
    const results = await Promise.all(
      orders.map((order) => this.quoteOrder(order, signal)),
    );

    const allAvailable = results.every(
      (order) => order.status === SHIPPING_QUOTE_STATUS.AVAILABLE,
    );
    const totalShippingFee = allAvailable
      ? results.reduce((sum, order) => sum + order.fee!, 0)
      : null;

    const quote = {
      quotedAddress: checkout.address,
      status: allAvailable
        ? SHIPPING_QUOTE_STATUS.AVAILABLE
        : SHIPPING_QUOTE_STATUS.UNAVAILABLE,
      carrier: SHIPPING_QUOTE_CARRIER.GHN,
      quotedAt: new Date().toISOString(),
      orders: results,
      totalShippingFee,
      grandTotal:
        totalShippingFee === null
          ? null
          : orders.reduce((sum, order) => sum + order.subtotal, 0) +
            totalShippingFee,
      currency: MONEY_CURRENCY.VND,
    };

    if (allAvailable) {
      this.quoteCache.set(cacheKey, {
        expiresAt: Date.now() + SHIPPING_QUOTE_CACHE_TTL_MS,
        value: quote,
      });
    }

    return quote;
  }

  private buildCacheKey(checkout: Checkout) {
    const { provinceId, districtId, wardCode, addressLine1 } = checkout.address;
    return `${checkout.id}:${provinceId}:${districtId}:${wardCode}:${addressLine1}`;
  }

  private async quoteOrder(
    order: CheckoutOrderWithPickup,
    signal: AbortSignal,
  ): Promise<QuoteOrder> {
    const { input, parcel, reason } = buildCarrierQuoteInput(
      order,
      order.pickup,
    );
    const base = {
      orderId: order.id,
      shopId: order.shopId,
      parcel,
      parcelCount: 1 as const,
      itemCount: order.items.length,
    };

    if (reason || !input) {
      return {
        ...base,
        status: SHIPPING_QUOTE_STATUS.UNAVAILABLE,
        reason: reason ?? SHIPPING_QUOTE_REASON.PICKUP_REQUIRED,
        fee: null,
        estimatedDeliveryAt: null,
      };
    }

    try {
      const response = await this.carrier.quote(input, signal);
      return {
        ...base,
        status: SHIPPING_QUOTE_STATUS.AVAILABLE,
        reason: null,
        fee: response.fee,
        estimatedDeliveryAt: response.estimatedDeliveryAt,
      };
    } catch (error) {
      const parsed = quoteReasonSchema.safeParse(
        error instanceof Error ? error.message : '',
      );
      return {
        ...base,
        status: SHIPPING_QUOTE_STATUS.UNAVAILABLE,
        reason: parsed.success
          ? parsed.data
          : SHIPPING_QUOTE_REASON.CARRIER_UNAVAILABLE,
        fee: null,
        estimatedDeliveryAt: null,
      };
    }
  }

  private assertActive(checkout: Checkout, now: Date) {
    const reservationIsInactive =
      checkout.status !== CHECKOUT_STATUS.HELD ||
      !checkout.expiresAt ||
      checkout.expiresAt <= now;
    if (reservationIsInactive) {
      throw new ConflictException('An active reservation is required');
    }
  }
}
