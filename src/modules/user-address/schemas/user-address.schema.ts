import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import {
  optionalInput,
  trimmedTextSchema,
} from '@/common/schemas/request.schema';

export const userAddressSchema = z.object({
  id: z.uuid(),
  recipientName: z.string(),
  phone: z.string(),
  addressLine: z.string(),
  provinceId: z.number().int().positive(),
  provinceName: z.string(),
  districtId: z.number().int().positive(),
  districtName: z.string(),
  wardCode: z.string(),
  wardName: z.string(),
  isDefault: z.boolean(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const userAddressListSchema = z.array(userAddressSchema);

export const createUserAddressSchema = z.strictObject({
  recipientName: trimmedTextSchema.min(1).max(100),
  phone: trimmedTextSchema.regex(/^\+?[0-9]{8,15}$/),
  addressLine: trimmedTextSchema.min(1).max(255),
  provinceId: z.coerce.number().int().positive(),
  districtId: z.coerce.number().int().positive(),
  wardCode: trimmedTextSchema.min(1).max(20),
  isDefault: optionalInput(z.boolean()),
});

export const updateUserAddressSchema = createUserAddressSchema
  .partial()
  .extend({
    recipientName: optionalInput(createUserAddressSchema.shape.recipientName),
    phone: optionalInput(createUserAddressSchema.shape.phone),
    addressLine: optionalInput(createUserAddressSchema.shape.addressLine),
    provinceId: optionalInput(createUserAddressSchema.shape.provinceId),
    districtId: optionalInput(createUserAddressSchema.shape.districtId),
    wardCode: optionalInput(createUserAddressSchema.shape.wardCode),
  });

export type CreateUserAddressInput = z.output<typeof createUserAddressSchema>;
export type UpdateUserAddressInput = z.output<typeof updateUserAddressSchema>;
