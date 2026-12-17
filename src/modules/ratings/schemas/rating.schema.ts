import z from 'zod';

import { dateTimeSchema } from '@/common/schemas/date-time.schema';

import {
  RATING_MIME_TYPES,
  RATING_POLICY,
  SHOP_REVIEW_RANK,
} from '../constants/rating.constant';

export const ratingInputSchema = z.strictObject({
  orderId: z.uuid(),
  stars: z.number().int().min(1).max(5),
  comment: z.string().trim().max(5000).nullable().optional().default(null),
  mediaIds: z
    .array(z.uuid())
    .max(RATING_POLICY.MAX_MEDIA)
    .refine((ids) => new Set(ids).size === ids.length)
    .default([]),
});
export const ratingReplySchema = z.strictObject({
  text: z.string().trim().min(1).max(5000),
});
export const ratingListSchema = z.strictObject({
  offset: z.coerce.number().int().nonnegative().max(100000).default(0),
});
export const ratingEligibilitySchema = z.object({ eligible: z.boolean() });

export const publicRatingSchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  buyerName: z.string().optional(),
  stars: z.number().int(),
  comment: z.string().nullable(),
  mediaIds: z.array(z.uuid()),
  mediaUrls: z.array(z.string()).default([]),
  attachments: z
    .array(
      z.object({
        id: z.uuid(),
        url: z.url(),
        mimeType: z.enum(RATING_MIME_TYPES),
      }),
    )
    .default([]),
  reply: z.string().nullable(),
  updatedAt: dateTimeSchema,
  verifiedTransaction: z.boolean(),
});
export const privateRatingSchema = publicRatingSchema.extend({
  orderId: z.uuid(),
  invalidated: z.boolean(),
  createdAt: dateTimeSchema,
});
export const shopReplyRatingSchema = publicRatingSchema;
export const publicRatingPageSchema = z.object({
  summary: z.object({
    count: z.number().int(),
    average: z.number().nullable(),
    distribution: z.record(z.string(), z.number()),
    verifiedBuyerCount: z.number().int(),
    rank: z.enum(SHOP_REVIEW_RANK),
  }),
  ratings: z.array(publicRatingSchema),
});
export const privateRatingListSchema = z.array(privateRatingSchema);
export type RatingInput = z.infer<typeof ratingInputSchema>;
