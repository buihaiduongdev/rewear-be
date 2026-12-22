import z from 'zod';

import { dateTimeSchema, paginatedSchema } from '@/common/schemas';
import {
  emailSchema,
  optionalInput,
  trimmedTextSchema,
} from '@/common/schemas/request.schema';
import { AuthProvider } from '@/modules/auth/enums';
import { ShopMemberRole } from '@/modules/shop/enums';

import { UserRole, UserStatus } from '../enums';

export const createUserSchema = z.strictObject({
  email: emailSchema,
  password: z.string().min(8).max(72),
  fullName: trimmedTextSchema.min(1).max(255),
  role: optionalInput(z.enum(UserRole)),
  status: optionalInput(z.enum(UserStatus)),
});

export const updateUserSchema = createUserSchema.partial().extend({
  email: optionalInput(createUserSchema.shape.email),
  password: optionalInput(createUserSchema.shape.password),
  fullName: optionalInput(createUserSchema.shape.fullName),
});

export const updateProfileSchema = z.strictObject({
  fullName: trimmedTextSchema.min(1).max(255),
});

export const userSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  fullName: z.string(),
  provider: z.enum(AuthProvider),
  role: z.enum(UserRole),
  status: z.enum(UserStatus),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const userProfileSchema = userSchema.extend({
  shop: z
    .object({
      id: z.uuid(),
      name: z.string(),
      memberRole: z.enum(ShopMemberRole),
    })
    .nullable(),
});

export const adminUserListItemSchema = userSchema.extend({
  codReturnCount: z.number().int().nonnegative().default(0),
  disputeCount: z.number().int().nonnegative().default(0),
});

export const userListSchema = paginatedSchema(adminUserListItemSchema);

export type CreateUserInput = z.output<typeof createUserSchema>;
export type UpdateUserInput = z.output<typeof updateUserSchema>;
export type UpdateProfileInput = z.output<typeof updateProfileSchema>;
