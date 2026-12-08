import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import { uuidSchema } from '@/common/schemas/request.schema';

import { ASSIGNABLE_SHOP_PERMISSION_KEYS } from '../constants';

const permissionsSchema = z.array(z.enum(ASSIGNABLE_SHOP_PERMISSION_KEYS));

export const createRoleSchema = z.strictObject({
  name: z.string().trim().min(1).max(80),
  permissions: permissionsSchema,
});

export const updateRoleSchema = z
  .strictObject({
    name: z.string().trim().min(1).max(80).optional(),
    permissions: permissionsSchema.optional(),
  })
  .refine(
    (input) => input.name !== undefined || input.permissions !== undefined,
    'Provide a name or permissions',
  );

export const assignRolesSchema = z.strictObject({
  roleIds: z.array(uuidSchema),
});

export const shopRoleSchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  name: z.string(),
  isDefault: z.boolean(),
  permissions: z.array(z.string()),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});
export const shopRoleListSchema = z.array(shopRoleSchema);
export const shopRoleItemSchema = z.object({
  id: z.uuid(),
  name: z.string(),
});

export const shopRoleAssignmentSchema = z.object({
  memberId: z.uuid(),
  roles: z.array(shopRoleItemSchema),
});

export const shopAccessSchema = z.object({
  isOwner: z.boolean(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
});
export const shopPermissionListSchema = z.array(z.string());

export type CreateRoleInput = z.output<typeof createRoleSchema>;
export type UpdateRoleInput = z.output<typeof updateRoleSchema>;
export type AssignRolesInput = z.output<typeof assignRolesSchema>;
