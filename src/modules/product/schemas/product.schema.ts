import z from 'zod';

import { paginatedSchema } from '@/common/pagination';
import { dateTimeSchema } from '@/common/schemas';
import { measurementsSchema } from '@/common/schemas/measurements.schema';
import { trimmedTextSchema, uuidSchema } from '@/common/schemas/request.schema';
import { shippingPackageSchema } from '@/common/schemas/shipping-package.schema';
import type { StorageService } from '@/infrastructure/storage';
import { MediaRole } from '@/modules/media/enums';

import type { Product } from '../entities';
import { ProductCondition, ProductStatus } from '../enums';

export { measurementsSchema } from '@/common/schemas/measurements.schema';

export const defectSchema = z.strictObject({
  description: trimmedTextSchema.min(1).max(1000),
  mediaIds: z
    .array(uuidSchema)
    .min(1)
    .max(10)
    .refine((ids) => new Set(ids).size === ids.length, 'Duplicate media ids'),
});

const optionalProductText = (schema: z.ZodString) =>
  schema
    .nullish()
    .transform((value) => (value === '' ? null : value))
    .optional();

export const createProductSchema = z.strictObject({
  categoryId: uuidSchema,
  shopId: uuidSchema,
  title: trimmedTextSchema.min(1).max(150).nullish(),
  description: optionalProductText(trimmedTextSchema.max(5000)),
  condition: z.enum(ProductCondition).nullish(),
  size: optionalProductText(trimmedTextSchema.max(50)),
  color: optionalProductText(trimmedTextSchema.max(50)),
  brand: optionalProductText(trimmedTextSchema.max(100)),
  price: z.number().int().min(0).max(2147483647).nullish(),
  measurements: measurementsSchema.optional(),
  shippingPackage: shippingPackageSchema.nullish(),
  repairs: optionalProductText(trimmedTextSchema.max(2000)),
  defects: z.array(defectSchema).max(20).optional(),
});

export const updateProductSchema = createProductSchema
  .omit({ shopId: true })
  .partial();
export const updateProductStatusSchema = z.strictObject({
  status: z.enum([ProductStatus.ACTIVE, ProductStatus.HIDDEN]),
});
export const suggestDescriptionSchema = z.strictObject({
  title: trimmedTextSchema.min(1).max(150),
  categoryName: trimmedTextSchema.min(1).max(100).optional(),
  brand: trimmedTextSchema.min(1).max(100).optional(),
  condition: z.enum(ProductCondition).optional(),
  size: trimmedTextSchema.min(1).max(50).optional(),
  color: trimmedTextSchema.min(1).max(50).optional(),
  material: trimmedTextSchema.min(1).max(100).optional(),
  measurements: measurementsSchema.optional(),
  repairs: trimmedTextSchema.min(1).max(1000).optional(),
  defects: z.array(trimmedTextSchema.min(1).max(500)).max(20).optional(),
  notes: trimmedTextSchema.min(1).max(1000).optional(),
});

export type CreateProductInput = z.output<typeof createProductSchema>;
export type UpdateProductInput = z.output<typeof updateProductSchema>;
export type UpdateProductStatusInput = z.output<
  typeof updateProductStatusSchema
>;
export type SuggestDescriptionInput = z.output<typeof suggestDescriptionSchema>;

export const productSchema = z.object({
  id: z.uuid(),
  categoryId: z.uuid(),
  shopId: z.uuid(),
  title: z.string().nullable(),
  description: z.string().nullable(),
  condition: z.enum(ProductCondition).nullable(),
  size: z.string().nullable(),
  color: z.string().nullable(),
  brand: z.string().nullable(),
  price: z.number().int().min(0).nullable(),
  measurements: measurementsSchema,
  shippingPackage: shippingPackageSchema.nullable().default(null),
  repairs: z.string().nullable(),
  defects: z.array(defectSchema),
  coverUrl: z.url().nullable(),
  mediaCount: z.number().int().nonnegative(),
  status: z.enum(ProductStatus),
  publishedAt: dateTimeSchema.nullable(),
  heldUntil: dateTimeSchema.nullable(),
  soldAt: dateTimeSchema.nullable(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
  category: z
    .object({
      id: z.uuid(),
      name: z.string(),
      slug: z.string(),
    })
    .nullable(),
  shop: z.object({
    id: z.uuid(),
    name: z.string(),
    logoUrl: z.string().nullable().default(null),
  }),
});

export const productListSchema = paginatedSchema(productSchema);

export const suggestDescriptionResponseSchema = z.object({
  description: z.string().min(1),
  model: z.string().min(1),
});

export type SuggestDescriptionResponse = z.output<
  typeof suggestDescriptionResponseSchema
>;

export function toProductResponse(product: Product, storage: StorageService) {
  const media = product.media ?? [];
  const cover = media.find((link) => link.role === MediaRole.COVER);
  return {
    ...product,
    shop: product.shop
      ? {
          ...product.shop,
          logoUrl: product.shop.logoMedia
            ? storage.getPublicUrl(product.shop.logoMedia.storageKey)
            : null,
        }
      : product.shop,
    coverUrl: cover ? storage.getPublicUrl(cover.media.storageKey) : null,
    mediaCount: media.length,
  };
}

export type ProductView = ReturnType<typeof toProductResponse>;
