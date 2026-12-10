import z from 'zod';

import { MONEY_CURRENCY } from '@/common/constants/money.constant';
import { resolvedShippingPackageSchema } from '@/common/schemas/shipping-package.schema';

import {
  SHIPPING_QUOTE_CARRIER,
  SHIPPING_QUOTE_REASON,
  SHIPPING_QUOTE_STATUS,
} from '../constants/shipping-quote.constant';

export const quoteReasonSchema = z.enum(SHIPPING_QUOTE_REASON);

const quoteOrderSchema = z.object({
  orderId: z.uuid(),
  shopId: z.uuid(),
  parcel: resolvedShippingPackageSchema.nullable(),
  parcelCount: z.literal(1),
  itemCount: z.number().int().positive(),
  status: z.enum(SHIPPING_QUOTE_STATUS),
  reason: quoteReasonSchema.nullable(),
  fee: z.number().int().nonnegative().nullable(),
  estimatedDeliveryAt: z.string().nullable(),
});

export const shippingQuoteSchema = z.object({
  status: z.enum(SHIPPING_QUOTE_STATUS),
  carrier: z.literal(SHIPPING_QUOTE_CARRIER.GHN),
  quotedAt: z.string(),
  orders: z.array(quoteOrderSchema),
  totalShippingFee: z.number().int().nonnegative().nullable(),
  grandTotal: z.number().int().nonnegative().nullable(),
  currency: z.literal(MONEY_CURRENCY.VND),
});

export type ShippingQuoteResult = z.output<typeof shippingQuoteSchema>;
export type QuoteOrder = z.output<typeof quoteOrderSchema>;
