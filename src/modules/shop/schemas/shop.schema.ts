import z from 'zod';

import { dateTimeSchema, paginatedSchema } from '@/common/schemas';
import {
  optionalInput,
  trimmedTextSchema,
  uuidSchema,
} from '@/common/schemas/request.schema';

import { ShopMemberRole, ShopStatus } from '../enums';

export const shopSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  logoUrl: z.string().nullable().default(null),
  status: z.enum(ShopStatus),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const shopListItemSchema = shopSchema.extend({
  disputeCount: z.number().int().nonnegative().optional(),
  ratingAverage: z.number().min(0).max(5).nullable().optional(),
  reviewCount: z.number().int().nonnegative().optional(),
});

export const shopListSchema = paginatedSchema(shopListItemSchema);

export const publicShopDetailSchema = shopSchema.extend({
  ownerVerified: z.boolean(),
  followerCount: z.number().int().nonnegative(),
  location: z.string().nullable(),
});

export const shopMembershipSchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  userId: z.uuid(),
  memberRole: z.enum(ShopMemberRole),
  createdAt: dateTimeSchema,
  shop: shopSchema,
});

export const shopMemberRoleItemSchema = z.object({
  id: z.uuid(),
  name: z.string(),
});

export const shopMemberSchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  userId: z.uuid(),
  memberRole: z.enum(ShopMemberRole),
  roles: z.array(shopMemberRoleItemSchema),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
  user: z.object({
    id: z.uuid(),
    email: z.email(),
    fullName: z.string(),
  }),
});

export const shopMemberListSchema = z.array(shopMemberSchema);

export const createShopSchema = z.strictObject({
  name: trimmedTextSchema.min(1).max(100),
  description: optionalInput(trimmedTextSchema.max(1000))
    .transform((value) => (value === '' ? null : value))
    .optional(),
  logoMediaId: uuidSchema,
});

export const updateShopSchema = createShopSchema.partial().extend({
  name: optionalInput(createShopSchema.shape.name),
  logoMediaId: uuidSchema.optional(),
});

export const updateShopStatusSchema = z.strictObject({
  status: z.enum(ShopStatus),
});

export type CreateShopInput = z.output<typeof createShopSchema>;
export type UpdateShopInput = z.output<typeof updateShopSchema>;
export type UpdateShopStatusInput = z.output<typeof updateShopStatusSchema>;

export const inviteSchema = z.strictObject({
  email: z.email().trim().toLowerCase(),
  roleIds: z.array(uuidSchema),
});

export type InviteShopMemberInput = z.output<typeof inviteSchema>;

export const shopInvitationSchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  userId: z.uuid(),
  expiresAt: dateTimeSchema,
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
  roleIds: z.array(z.uuid()),
  user: z
    .object({ id: z.uuid(), email: z.email(), fullName: z.string() })
    .optional(),
  shop: z.object({ id: z.uuid(), name: z.string() }).optional(),
});
export const shopInvitationListSchema = z.array(shopInvitationSchema);
export const acceptedShopMemberSchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  userId: z.uuid(),
  memberRole: z.string(),
  createdAt: dateTimeSchema,
});

export const shopFollowInputSchema = z.strictObject({}).default({});

export const shopFollowStateSchema = z.object({
  shopId: z.uuid(),
  following: z.boolean(),
});

export const shopFollowPageSchema = paginatedSchema(
  z.object({
    shopId: z.uuid(),
    shop: z.object({
      id: z.uuid(),
      name: z.string(),
      status: z.enum(ShopStatus),
      logoUrl: z.url().nullable(),
    }),
  }),
);

export const adminShopDetailSchema = shopSchema.extend({
  owner: z
    .object({
      id: z.uuid(),
      fullName: z.string(),
      email: z.email(),
    })
    .nullable(),
  kyc: z
    .object({
      id: z.uuid(),
      documentNumber: z.string(),
      submittedAt: dateTimeSchema.nullable(),
      reviewedAt: dateTimeSchema.nullable(),
      reason: z.string().nullable(),
    })
    .nullable(),
  pickupLocation: z
    .object({
      contactName: z.string(),
      phone: z.string(),
      addressLine1: z.string(),
      wardName: z.string().nullable(),
      districtName: z.string().nullable(),
      provinceName: z.string().nullable(),
      ghnSyncStatus: z.string(),
      ghnShopId: z.number().int().nullable(),
    })
    .nullable(),
  stats: z.object({
    memberCount: z.number().int().nonnegative(),
    productCount: z.number().int().nonnegative(),
    orderCount: z.number().int().nonnegative(),
    disputeCount: z.number().int().nonnegative(),
    followerCount: z.number().int().nonnegative(),
    reviewCount: z.number().int().nonnegative(),
    ratingAverage: z.number().nullable(),
  }),
});
