import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { In, Repository } from 'typeorm';

import { MONEY_CURRENCY } from '@/common/constants/money.constant';
import {
  type CarrierQuoteInput,
  ShippingService,
} from '@/infrastructure/shipping';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';

import { CHECKOUT_STATUS } from './constants/checkout.constant';
import {
  SHIPPING_QUOTE_CARRIER,
  SHIPPING_QUOTE_ENVIRONMENT,
  SHIPPING_QUOTE_ORDER_STATUS,
  SHIPPING_QUOTE_PARCEL_METHOD,
  SHIPPING_QUOTE_REASON,
  SHIPPING_QUOTE_STATUS,
} from './constants/shipping-quote.constant';
import { CheckoutOrder } from './entities/checkout-order.entity';
import { Checkout } from './entities/checkout.entity';
import {
  type QuoteOrder,
  quoteReasonSchema,
  type ShippingQuoteResult,
  toShippingQuoteInputs,
} from './schemas/shipping-quote.schema';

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
    const checkout = await this.checkoutRepository.findOneByOrFail({
      id: checkoutId,
      buyerId,
    });
    this.assertActive(checkout, new Date());

    const orders = await this.checkoutRepository.manager.find(CheckoutOrder, {
      where: { checkoutId },
      order: { id: 'ASC' },
    });
    const shopIds = [...new Set(orders.map((order) => order.shopId))];
    const pickups = shopIds.length
      ? await this.checkoutRepository.manager.find(PickupLocation, {
          where: { shopId: In(shopIds) },
        })
      : [];
    const { inputs, results } = toShippingQuoteInputs(orders, pickups);
    await this.quoteOrders(inputs, results);

    const quoted = results.filter(
      (order) => order.status === SHIPPING_QUOTE_ORDER_STATUS.QUOTED,
    );
    const status =
      quoted.length === results.length
        ? SHIPPING_QUOTE_STATUS.READY
        : quoted.length
          ? SHIPPING_QUOTE_STATUS.PARTIAL
          : SHIPPING_QUOTE_STATUS.UNAVAILABLE;
    const totalShippingFee =
      status === SHIPPING_QUOTE_STATUS.READY
        ? quoted.reduce((sum, order) => sum + order.fee!, 0)
        : null;
    return {
      quotedAddress: checkout.address,
      status,
      environment: SHIPPING_QUOTE_ENVIRONMENT.SANDBOX,
      carrier: SHIPPING_QUOTE_CARRIER.GHN,
      parcelMethod: SHIPPING_QUOTE_PARCEL_METHOD.BOUNDING_STACK_V1,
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

  private async quoteOrders(
    inputs: (CarrierQuoteInput | null)[],
    results: QuoteOrder[],
  ) {
    const signal = AbortSignal.timeout(8000);
    await Promise.all(
      results.map(async (order, index) => {
        if (order.reason) return;
        try {
          const input = inputs[index];
          if (!input) throw new Error(SHIPPING_QUOTE_REASON.PICKUP_REQUIRED);
          const response = await this.carrier.quote(input, signal);
          order.status = SHIPPING_QUOTE_ORDER_STATUS.QUOTED;
          order.fee = response.fee;
          order.estimatedDeliveryAt = response.estimatedDeliveryAt;
        } catch (error) {
          const reason = quoteReasonSchema.safeParse(
            error instanceof Error ? error.message : '',
          );
          order.reason = reason.success
            ? reason.data
            : SHIPPING_QUOTE_REASON.CARRIER_UNAVAILABLE;
        }
      }),
    );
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
