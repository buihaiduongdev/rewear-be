import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import { trimmedTextSchema } from '@/common/schemas/request.schema';
import { createUserAddressSchema } from '@/modules/user-address/schemas/user-address.schema';

export const savePickupLocationSchema = createUserAddressSchema
  .pick({
    phone: true,
    provinceId: true,
    districtId: true,
    wardCode: true,
  })
  .extend({
    contactName: trimmedTextSchema.min(1).max(100),
    addressLine1: trimmedTextSchema.min(1).max(255),
  });
export type SavePickupLocationInput = z.output<typeof savePickupLocationSchema>;

export const pickupLocationSchema = z.object({
  id: z.uuid(),
  ghnShopId: z.number().int().positive().nullable(),
  ghnSyncStatus: z.enum([
    'NOT_CONNECTED',
    'CREATING',
    'CONNECTED',
    'UNKNOWN',
    'STALE',
  ]),
  contactName: z.string(),
  phone: z.string(),
  addressLine1: z.string(),
  countryCode: z.literal('VN'),
  provinceId: z.number().int().positive(),
  provinceName: z.string(),
  districtId: z.number().int().positive(),
  districtName: z.string(),
  wardCode: z.string(),
  wardName: z.string(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});
export const pickupLocationResultSchema = z.object({
  location: pickupLocationSchema.nullable(),
});

export const connectGhnShopSchema = z
  .object({
    provinceId: z.number().int().positive().optional(),
    districtId: z.number().int().positive().optional(),
    wardCode: z.string().trim().min(1).max(20).optional(),
  })
  .optional()
  .default({});
export type ConnectGhnShopInput = z.output<typeof connectGhnShopSchema>;

export const ghnShopSchema = z.object({
  shopId: z.number(),
  name: z.string(),
  phone: z.string(),
  address: z.string(),
  districtId: z.number(),
  wardCode: z.string(),
  active: z.boolean(),
});

export const ghnProvinceListSchema = z.array(
  z.object({ id: z.number(), name: z.string() }),
);
export const ghnDistrictListSchema = z.array(
  z.object({ id: z.number(), name: z.string() }),
);
export const ghnWardListSchema = z.array(
  z.object({ id: z.string(), name: z.string() }),
);

export const ghnDistrictsQuerySchema = z.strictObject({
  provinceId: z.coerce.number().int().positive(),
});
export const ghnWardsQuerySchema = z.strictObject({
  districtId: z.coerce.number().int().positive(),
});
