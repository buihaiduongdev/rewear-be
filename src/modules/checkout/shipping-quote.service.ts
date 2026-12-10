import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { MONEY_CURRENCY } from '@/common/constants/money.constant';
import { ShippingService } from '@/infrastructure/shipping';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { buildCarrierQuoteInput } from '@/modules/shipment/schemas/shipment.schema';

import { CHECKOUT_STATUS } from './constants/checkout.constant';
import {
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

@Injectable()
export class ShippingQuoteService {
  constructor(
    @InjectRepository(Checkout)
    private readonly checkoutRepository: Repository<Checkout>,
    private readonly carrier: ShippingService,
  ) {}

  async refresh(
    buyerId: string,
    checkoutId: string,
  ): Promise<ShippingQuoteResult & { quotedAddress: Checkout['address'] }> {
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
    this.assertActive(checkout, new Date());

    const orders = checkout.orders ?? [];
    const signal = AbortSignal.timeout(8000);
    const results = await Promise.all(
      orders.map((order) => this.quoteOrder(order, signal)),
    );

    const latest = await this.checkoutRepository.findOneByOrFail({
      id: checkoutId,
      buyerId,
    });
    this.assertActive(latest, new Date());

    const allAvailable = results.every(
      (order) => order.status === SHIPPING_QUOTE_STATUS.AVAILABLE,
    );
    const totalShippingFee = allAvailable
      ? results.reduce((sum, order) => sum + order.fee!, 0)
      : null;

    return {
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
