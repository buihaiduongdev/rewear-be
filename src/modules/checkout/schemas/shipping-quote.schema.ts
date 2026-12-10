import z from 'zod';

import { MONEY_CURRENCY } from '@/common/constants/money.constant';
import { resolvedShippingPackageSchema } from '@/common/schemas/shipping-package.schema';
import type { CarrierQuoteInput } from '@/infrastructure/shipping';
import type { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { buildCarrierQuoteInput } from '@/modules/shipment/schemas/shipment.schema';

import {
  SHIPPING_QUOTE_CARRIER,
  SHIPPING_QUOTE_ENVIRONMENT,
  SHIPPING_QUOTE_ORDER_STATUS,
  SHIPPING_QUOTE_PARCEL_METHOD,
  SHIPPING_QUOTE_REASON,
  SHIPPING_QUOTE_STATUS,
} from '../constants/shipping-quote.constant';
import type { CheckoutOrder } from '../entities/checkout-order.entity';

export const quoteReasonSchema = z.enum(SHIPPING_QUOTE_REASON);
export const quoteOrderSchema = z.object({
  orderId: z.uuid(),
  shopId: z.uuid(),
  parcel: resolvedShippingPackageSchema.nullable(),
  parcelCount: z.literal(1),
  itemCount: z.number().int().positive(),
  status: z.enum(SHIPPING_QUOTE_ORDER_STATUS),
  reason: quoteReasonSchema.nullable(),
  fee: z.number().int().nonnegative().nullable(),
  estimatedDeliveryAt: z.string().nullable(),
});
export const shippingQuoteSchema = z.object({
  status: z.enum(SHIPPING_QUOTE_STATUS),
  environment: z.literal(SHIPPING_QUOTE_ENVIRONMENT.SANDBOX),
  carrier: z.literal(SHIPPING_QUOTE_CARRIER.GHN),
  parcelMethod: z.literal(SHIPPING_QUOTE_PARCEL_METHOD.BOUNDING_STACK_V1),
  quotedAt: z.string(),
  orders: z.array(quoteOrderSchema),
  totalShippingFee: z.number().int().nonnegative().nullable(),
  grandTotal: z.number().int().nonnegative().nullable(),
  currency: z.literal(MONEY_CURRENCY.VND),
});

export type ShippingQuoteResult = z.output<typeof shippingQuoteSchema>;
export type QuoteOrder = z.output<typeof quoteOrderSchema>;

export function toShippingQuoteInputs(
  orders: CheckoutOrder[],
  pickups: PickupLocation[],
): { inputs: (CarrierQuoteInput | null)[]; results: QuoteOrder[] } {
  const pickupByShop = new Map(pickups.map((p) => [p.shopId, p]));
  const inputs: (CarrierQuoteInput | null)[] = [];
  const results: QuoteOrder[] = [];

  for (const order of orders) {
    const { input, parcel, reason } = buildCarrierQuoteInput(
      order,
      pickupByShop.get(order.shopId),
    );
    inputs.push(input);
    results.push({
      orderId: order.id,
      shopId: order.shopId,
      parcel,
      parcelCount: 1,
      itemCount: order.items.length,
      status: SHIPPING_QUOTE_ORDER_STATUS.UNAVAILABLE,
      reason,
      fee: null,
      estimatedDeliveryAt: null,
    });
  }

  return { inputs, results };
}
