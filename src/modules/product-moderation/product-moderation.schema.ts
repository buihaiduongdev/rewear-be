import z from 'zod';

import { trimmedTextSchema } from '@/common/schemas/request.schema';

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
  reason: trimmedTextSchema.min(1).max(2000),
});

export const productModerationSchema = z.object({
  productId: z.uuid(),
  version: z.number().int().positive(),
  reason: z.string().nullable(),
});

export type ModerateProductInput = z.output<typeof moderateProductSchema>;
export type SuspendProductInput = z.output<typeof suspendProductSchema>;
