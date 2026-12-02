import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import {
  optionalInput,
  trimmedTextSchema,
  uuidSchema,
} from '@/common/schemas/request.schema';

import { ShopMemberRole, ShopStatus } from '../enums';
import { ShopInvitationStatus } from '../enums/shop-invitation-status.enum';

export const shopSchema = z.object({
  identitySalesPaused: z.boolean().default(false),
  id: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  logoUrl: z.string().nullable().default(null),
  status: z.enum(ShopStatus),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const shopListSchema = z.array(shopSchema);

export const shopMembershipSchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  userId: z.uuid(),
  memberRole: z.enum(ShopMemberRole),
  status: z.string().default('ACTIVE'),
  joinedAt: dateTimeSchema,
  shop: shopSchema,
});

export const shopMembershipListSchema = z.array(shopMembershipSchema);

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
  joinedAt: dateTimeSchema,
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
  description: optionalInput(trimmedTextSchema.max(1000)),
  logoMediaId: uuidSchema.nullable().optional(),
});

export const updateShopSchema = createShopSchema.partial().extend({
  name: optionalInput(createShopSchema.shape.name),
  status: optionalInput(z.enum([ShopStatus.ACTIVE, ShopStatus.INACTIVE])),
});

export type CreateShopInput = z.output<typeof createShopSchema>;
export type UpdateShopInput = z.output<typeof updateShopSchema>;

export const inviteSchema = z.strictObject({
  email: z.email().trim().toLowerCase(),
  roleIds: z.array(uuidSchema),
});

export type InviteShopMemberInput = z.output<typeof inviteSchema>;

export const shopInvitationSchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  userId: z.uuid(),
  status: z.enum(ShopInvitationStatus),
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
  joinedAt: dateTimeSchema,
});

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 100;

const pageOf = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    totalCount: z.number().int().nonnegative(),
    limit: z.number().int(),
    offset: z.number().int(),
  });

export const shopFollowQuerySchema = z.object({
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_PAGE_SIZE)
    .default(DEFAULT_PAGE_SIZE),
  offset: z.coerce.number().int().min(0).default(0),
});

export const shopFollowInputSchema = z.strictObject({}).default({});

export const shopFollowStateSchema = z.object({
  shopId: z.uuid(),
  following: z.boolean(),
  followedAt: dateTimeSchema.nullable(),
});

export const shopFollowPageSchema = pageOf(
  z.object({
    shopId: z.uuid(),
    followedAt: dateTimeSchema,
    shop: z.object({
      id: z.uuid(),
      name: z.string(),
      status: z.enum(ShopStatus),
    }),
  }),
);

export type ShopFollowQuery = z.infer<typeof shopFollowQuerySchema>;
