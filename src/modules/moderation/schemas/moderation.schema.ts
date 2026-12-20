import z from 'zod';

import { trimmedTextSchema } from '@/common/schemas/request.schema';
import { mediaListSchema } from '@/modules/media/schemas';
import { ProductCondition } from '@/modules/product/enums';
import { productSchema } from '@/modules/product/schemas';

export const publishProductSchema = z.object({
  title: z.string().min(1),
  categoryId: z.string().min(1),
  condition: z.enum(ProductCondition),
  description: z.string().trim().min(1),
  price: z.number().positive(),
});

export const moderateProductSchema = z
  .strictObject({
    version: z.number().int().positive(),
    decision: z.enum(['APPROVE', 'REJECT']),
    reason: trimmedTextSchema.min(1).max(2000).optional(),
  })
  .refine((input) => input.decision !== 'REJECT' || !!input.reason, {
    message: 'A rejection reason is required',
    path: ['reason'],
  });
export const suspendProductSchema = z.strictObject({
  version: z.number().int().positive(),
  reason: trimmedTextSchema.min(1).max(2000),
});

export const productModerationSchema = z.object({
  productId: z.uuid(),
  version: z.number().int().positive(),
  reason: z.string().nullable(),
});
export const productReviewDetailSchema = productSchema.extend({
  media: mediaListSchema,
  moderation: productModerationSchema.omit({ productId: true }),
});

export type ModerateProductInput = z.output<typeof moderateProductSchema>;
export type SuspendProductInput = z.output<typeof suspendProductSchema>;
