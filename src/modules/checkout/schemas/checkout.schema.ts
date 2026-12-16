import z from 'zod';

import { MONEY_CURRENCY } from '@/common/constants/money.constant';
import { dateTimeSchema } from '@/common/schemas';
import { resolvedShippingPackageSchema } from '@/common/schemas/shipping-package.schema';
import { allocateCoins } from '@/modules/coins/schemas/coin.schema';

import {
  CHECKOUT_MAX_ITEMS,
  CHECKOUT_STATUS,
} from '../constants/checkout.constant';
import type { CheckoutOrder } from '../entities/checkout-order.entity';
import type { Checkout } from '../entities/checkout.entity';

export type CheckoutStatus =
  (typeof CHECKOUT_STATUS)[keyof typeof CHECKOUT_STATUS];

export const createCheckoutSchema = z.strictObject({
  requestId: z.uuid(),
  addressId: z.uuid(),
  productIds: z
    .array(z.uuid())
    .min(1)
    .max(CHECKOUT_MAX_ITEMS)
    .refine(
      (ids) => new Set(ids).size === ids.length,
      'Duplicate products are not allowed',
    ),
});
export type CreateCheckoutInput = z.infer<typeof createCheckoutSchema>;
export const changeCheckoutAddressSchema = createCheckoutSchema.pick({
  addressId: true,
});

const addressSchema = z.object({
  recipientName: z.string(),
  phone: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  countryCode: z.string(),
  provinceId: z.number().int().positive(),
  provinceName: z.string(),
  districtId: z.number().int().positive(),
  districtName: z.string(),
  wardCode: z.string(),
  wardName: z.string(),
  postalCode: z.string().nullable(),
  deliveryInstructions: z.string().nullable(),
});
export type CheckoutAddress = z.infer<typeof addressSchema>;

const removedCheckoutItemSchema = z.object({
  productId: z.uuid(),
  reason: z.string(),
});
export type RemovedCheckoutItem = z.infer<typeof removedCheckoutItemSchema>;

const checkoutItemSchema = z.object({
  shippingPackage: resolvedShippingPackageSchema.nullable().default(null),
  coinDiscount: z.number().int().nonnegative().default(0),
  productId: z.uuid(),
  title: z.string(),
  price: z.number().int(),
  size: z.string().nullable(),
  color: z.string().nullable().optional(),
  condition: z.string(),
  coverUrl: z.string().nullable(),
});
export type CheckoutItem = Omit<
  z.infer<typeof checkoutItemSchema>,
  'coinDiscount'
> & {
  coinDiscount?: number;
};

export const checkoutSchema = z.object({
  coinDiscount: z.number().int().nonnegative().default(0),
  id: z.uuid(),
  deliveryAddressId: z.uuid(),
  status: z.enum(CHECKOUT_STATUS),
  expiresAt: dateTimeSchema.nullable(),
  holdSeconds: z.number().int(),
  removedItems: z.array(removedCheckoutItemSchema),
  address: addressSchema,
  orders: z.array(
    z.object({
      coinDiscount: z.number().int().nonnegative().default(0),
      id: z.uuid(),
      shopId: z.uuid(),
      shopName: z.string(),
      address: addressSchema,
      items: z.array(checkoutItemSchema),
      subtotal: z.number().int(),
      shippingFee: z.number().int().nullable(),
    }),
  ),
  subtotal: z.number().int(),
  currency: z.literal(MONEY_CURRENCY.VND),
});

export const selectCheckoutCoinsSchema = z.strictObject({
  requestId: z.uuid(),
  amount: z.number().int().nonnegative(),
});
export type SelectCheckoutCoinsInput = z.infer<
  typeof selectCheckoutCoinsSchema
>;

export function toCheckoutResponse(
  checkout: Checkout,
  orders: CheckoutOrder[],
) {
  const allocation = allocateCoins(
    orders.map((order) => ({ id: order.id, amount: order.subtotal })),
    checkout.coinDiscount ?? 0,
  );
  return {
    ...checkout,
    deliveryAddressId: checkout.address?.savedAddressId ?? checkout.addressId,
    orders: orders.map((order) => {
      const coinDiscount = allocation.get(order.id) ?? 0;
      const items = allocateCoins(
        order.items.map((item) => ({
          id: item.productId,
          amount: item.price,
        })),
        coinDiscount,
        false,
      );
      return {
        ...order,
        coinDiscount,
        items: order.items.map((item) => ({
          ...item,
          coinDiscount: items.get(item.productId) ?? 0,
        })),
        shopName: order.shop.name,
      };
    }),
    subtotal: orders.reduce((total, order) => total + order.subtotal, 0),
    currency: MONEY_CURRENCY.VND,
  };
}
