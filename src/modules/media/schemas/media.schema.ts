import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import type { StorageService } from '@/infrastructure/storage';

import { MAX_PRODUCT_MEDIA } from '../constants';
import type { ProductMedia } from '../entities';
import { MediaRole, MediaType } from '../enums';

export const createMediaUploadTicketSchema = z.strictObject({
  mimeType: z.string().max(100),
  sizeBytes: z.number().int().min(1),
  visibility: z.enum(['public', 'private']).default('public'),
});

export const mediaAngleSchema = z.enum([
  'FRONT',
  'BACK',
  'LABEL',
  'DETAIL',
  'DEFECT',
]);

export const updateMediaAngleSchema = z.strictObject({
  angle: mediaAngleSchema.nullable(),
});

export const confirmMediaUploadSchema = z.strictObject({
  mediaId: z.uuid(),
  angle: mediaAngleSchema.nullish(),
});

export const reorderMediaSchema = z.strictObject({
  mediaIds: z
    .array(z.uuidv4())
    .max(MAX_PRODUCT_MEDIA)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: 'mediaIds must contain unique values',
    })
    .meta({ uniqueItems: true }),
});

export type CreateMediaUploadTicketInput = z.output<
  typeof createMediaUploadTicketSchema
>;
export type ConfirmMediaUploadInput = z.output<typeof confirmMediaUploadSchema>;
export type ReorderMediaInput = z.output<typeof reorderMediaSchema>;
export type UpdateMediaAngleInput = z.output<typeof updateMediaAngleSchema>;

export const mediaUploadTicketSchema = z.object({
  id: z.uuid(),
  uploadUrl: z.url(),
  method: z.literal('PUT'),
  headers: z.record(z.string(), z.string()),
});

export const mediaSchema = z.object({
  id: z.uuid(),
  url: z.url(),
  mediaType: z.enum(MediaType),
  mimeType: z.string(),
  sizeBytes: z.number().int().nonnegative(),
  role: z.enum(MediaRole),
  angle: z.string().nullable(),
  sortOrder: z.number().int().nonnegative(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const mediaListSchema = z.array(mediaSchema);

export interface ProductMediaView {
  id: string;
  url: string;
  mediaType: MediaType;
  mimeType: string;
  sizeBytes: number;
  role: MediaRole;
  angle: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export function toProductMediaResponse(
  link: ProductMedia,
  storage: StorageService,
): ProductMediaView {
  return {
    id: link.mediaId,
    url: storage.getPublicUrl(link.media.storageKey),
    mediaType: link.media.mediaType,
    mimeType: link.media.mimeType,
    sizeBytes: link.media.sizeBytes,
    role: link.role,
    angle: link.angle ?? null,
    sortOrder: link.sortOrder,
    createdAt: link.media.createdAt,
    updatedAt: link.media.updatedAt,
  };
}
