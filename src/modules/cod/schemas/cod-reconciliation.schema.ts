import z from 'zod';

import { BASIS_POINTS_SCALE } from '@/common/constants/money.constant';
import { vndAmountSchema } from '@/common/schemas/money.schema';

export const vndSchema = vndAmountSchema;

export const reconciliationMoneySchema = z
  .object({
    subtotal: vndSchema,
    shippingFee: vndSchema,
    total: vndSchema,
    coinDiscount: vndSchema.optional().default(0),
    commissionBasisPoints: z.number().int().min(0).max(BASIS_POINTS_SCALE),
    items: z
      .array(
        z.object({
          productId: z.string().min(1),
          price: vndSchema,
          coinDiscount: vndSchema.optional().default(0),
        }),
      )
      .min(1),
  })
  .refine(
    (order) =>
      order.items.reduce((sum, item) => sum + item.price, 0) ===
        order.subtotal &&
      order.subtotal + order.shippingFee - order.coinDiscount === order.total &&
      new Set(order.items.map((item) => item.productId)).size ===
        order.items.length,
    'Order money mismatch',
  );

export const financeListSchema = z.strictObject({
  offset: z.coerce.number().int().min(0).max(100000).optional(),
});
export const financeHistorySchema = financeListSchema.pick({ offset: true });

export type FinanceListInput = z.output<typeof financeListSchema>;
