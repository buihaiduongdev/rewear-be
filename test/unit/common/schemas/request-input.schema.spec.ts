import { AuthProvider } from '@/modules/auth/enums';
import {
  forgotPasswordSchema,
  loginSchema,
  oauthLoginSchema,
  registerSchema,
  resendVerificationSchema,
} from '@/modules/auth/schemas/auth-input.schema';
import {
  createCategorySchema,
  updateCategorySchema,
} from '@/modules/category/schemas/category-input.schema';
import {
  createMediaUploadTicketSchema,
  reorderMediaSchema,
} from '@/modules/media/schemas/media-input.schema';
import { moderateProductSchema } from '@/modules/product-moderation/product-moderation.schema';
import { ProductCondition } from '@/modules/product/enums';
import {
  createProductSchema,
  updateProductSchema,
  updateProductStatusSchema,
} from '@/modules/product/schemas/product.schema';
import {
  createShopSchema,
  updateShopSchema,
} from '@/modules/shop/schemas/shop.schema';
import {
  createUserAddressSchema,
  updateUserAddressSchema,
} from '@/modules/user-address/schemas/user-address.schema';
import {
  createUserSchema,
  updateProfileSchema,
  updateUserSchema,
} from '@/modules/user/schemas/user-input.schema';

describe('Request schema compatibility', () => {
  it.each([registerSchema, createUserSchema, updateUserSchema])(
    'trims full names before validating their length',
    (schema) => {
      const input = { email: 'an@example.com', password: 'Password123!' };
      expect(schema.parse({ ...input, fullName: '  An  ' }).fullName).toBe(
        'An',
      );
      expect(schema.safeParse({ ...input, fullName: '   ' }).success).toBe(
        false,
      );
    },
  );

  it('trims profile full name before validating length', () => {
    expect(updateProfileSchema.parse({ fullName: '  An  ' }).fullName).toBe(
      'An',
    );
    expect(updateProfileSchema.safeParse({ fullName: '   ' }).success).toBe(
      false,
    );
  });

  const id = '598745cf-8764-499a-ad43-e6223713ee90';
  const product = {
    shopId: id,
    categoryId: id,
    title: '  Áo   khoác  ',
    condition: ProductCondition.GOOD,
    price: 0,
  };

  it.each([
    ['register', registerSchema, { password: 'Password123!', fullName: 'An' }],
    ['login', loginSchema, { password: 'Password123!' }],
    ['forgot password', forgotPasswordSchema, {}],
    ['resend verification', resendVerificationSchema, {}],
    [
      'create user',
      createUserSchema,
      { password: 'Password123!', fullName: 'An' },
    ],
    ['update user', updateUserSchema, {}],
  ])('limits %s emails to 255 characters', (_, schema, input) => {
    const email = `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.${'d'.repeat(62)}`;
    expect(email).toHaveLength(255);
    expect(schema.safeParse({ ...input, email }).success).toBe(true);
    const invalid = schema.safeParse({ ...input, email: `${email}e` });
    expect(invalid.success).toBe(false);
    expect(invalid.error?.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: ['email'],
          code: 'too_big',
          maximum: 255,
        }),
      ]),
    );
  });

  it('normalizes whitespace and keeps numeric boundaries without coercing body strings', () => {
    expect(createProductSchema.parse(product).title).toBe('Áo khoác');
    expect(
      createProductSchema.safeParse({ ...product, price: '100' }).success,
    ).toBe(false);
    expect(
      createProductSchema.safeParse({ ...product, price: 2147483648 }).success,
    ).toBe(false);
    expect(
      createProductSchema.safeParse({ ...product, title: '   ' }).success,
    ).toBe(false);
  });

  it('normalizes optional product text before service logic', () => {
    expect(
      updateProductSchema.parse({
        description: '  ',
        size: '  M  ',
        color: null,
      }),
    ).toEqual({ description: null, size: 'M', color: null });
    expect(updateProductSchema.parse({})).toEqual({});
    expect(
      createProductSchema.parse({
        ...product,
        brand: '  ',
        repairs: '  hem fixed  ',
      }),
    ).toMatchObject({ brand: null, repairs: 'hem fixed' });
  });

  it('validates and trims rejection reasons in the request schema', () => {
    expect(
      moderateProductSchema.safeParse({
        version: 1,
        decision: 'REJECT',
        reason: '   ',
      }).success,
    ).toBe(false);
    expect(
      moderateProductSchema.parse({
        version: 1,
        decision: 'REJECT',
        reason: '  No label  ',
      }).reason,
    ).toBe('No label');
    expect(
      moderateProductSchema.safeParse({ version: 1, decision: 'APPROVE' })
        .success,
    ).toBe(true);
  });

  it('rejects writable ownership and status fields outside each request contract', () => {
    expect(updateProductSchema.safeParse({ shopId: id }).success).toBe(false);
    expect(
      createProductSchema.safeParse({ ...product, status: 'ACTIVE' }).success,
    ).toBe(false);
    expect(
      updateProductStatusSchema.safeParse({ status: 'HELD' }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({
        email: 'a@example.com',
        password: '12345678',
        fullName: 'An',
        role: 'ADMIN',
      }).success,
    ).toBe(false);
  });

  it.each([
    updateCategorySchema,
    updateShopSchema,
    updateProductSchema,
    updateUserSchema,
    updateUserAddressSchema,
  ])('allows an empty PATCH without applying create defaults', (schema) => {
    expect(schema.parse({})).toEqual({});
  });

  it.each(['label', 'postalCode', 'deliveryInstructions', 'countryCode'])(
    'rejects removed address field %s',
    (field) => {
      expect(
        updateUserAddressSchema.safeParse({ [field]: 'value' }).success,
      ).toBe(false);
    },
  );

  it('accepts addressLine as the address field', () => {
    expect(
      updateUserAddressSchema.parse({ addressLine: '12 Nguyễn Huệ' }),
    ).toEqual({ addressLine: '12 Nguyễn Huệ' });
  });

  it('rejects the removed second address line', () => {
    expect(
      updateUserAddressSchema.safeParse({ addressLine2: 'Floor 3' }).success,
    ).toBe(false);
  });

  it('preserves explicit null for nullable text but treats legacy null optional flags as absent', () => {
    expect(
      updateProductSchema.parse({ description: null, size: null }),
    ).toEqual({ description: null, size: null });
    expect(
      createCategorySchema.parse({ name: 'Áo', isActive: null }).isActive,
    ).toBeUndefined();
    expect(updateShopSchema.parse({ name: null }).name).toBeUndefined();
  });

  it('requires real booleans and valid three-level address codes', () => {
    const address = {
      recipientName: '  Nguyễn   An ',
      phone: '0912345678',
      addressLine: ' 12  Nguyễn Huệ ',
      provinceId: 202,
      districtId: 1442,
      wardCode: '20101',
    };
    expect(createUserAddressSchema.parse(address).recipientName).toBe(
      'Nguyễn An',
    );
    expect(
      createUserAddressSchema.safeParse({ ...address, isDefault: 'false' })
        .success,
    ).toBe(false);
    expect(
      createUserAddressSchema.safeParse({ ...address, provinceId: -1 }).success,
    ).toBe(false);
    expect(
      createUserAddressSchema.safeParse({ ...address, districtId: 0 }).success,
    ).toBe(false);
    expect(
      createUserAddressSchema.safeParse({ ...address, wardCode: '' }).success,
    ).toBe(false);
    expect(
      createUserAddressSchema.safeParse({ ...address, label: '' }).success,
    ).toBe(false);
  });

  it('preserves strict media array and upload validation', () => {
    expect(reorderMediaSchema.safeParse({ mediaIds: [id, id] }).success).toBe(
      false,
    );
    expect(reorderMediaSchema.parse({ mediaIds: [] })).toEqual({
      mediaIds: [],
    });
    expect(
      createMediaUploadTicketSchema.safeParse({
        mimeType: 'image/jpeg',
        sizeBytes: '12',
      }).success,
    ).toBe(false);
    expect(
      createMediaUploadTicketSchema.safeParse({
        mimeType: 'image/jpeg',
        sizeBytes: 0,
      }).success,
    ).toBe(false);
  });

  it.each([createShopSchema, updateShopSchema])(
    'normalizes shop name with trimmedTextSchema and rejects whitespace-only',
    (schema) => {
      expect(
        schema.safeParse({
          name: '   ',
          logoMediaId: '0b8b4a7c-5a28-4ee3-90f6-62ba3c8f56c6',
        }).success,
      ).toBe(false);
      expect(
        schema.parse({
          name: '  Closet  ',
          logoMediaId: '0b8b4a7c-5a28-4ee3-90f6-62ba3c8f56c6',
        }).name,
      ).toBe('Closet');
    },
  );

  it.each([createCategorySchema, updateCategorySchema])(
    'normalizes category name with trimmedTextSchema and rejects whitespace-only',
    (schema) => {
      expect(schema.safeParse({ name: '   ' }).success).toBe(false);
      expect(schema.parse({ name: '  Áo khoác  ' }).name).toBe('Áo khoác');
    },
  );

  it('generates a category slug from the name and rejects client slugs', () => {
    expect(createCategorySchema.parse({ name: '  Áo Đầm  ' })).toMatchObject({
      name: 'Áo Đầm',
      slug: 'ao-dam',
    });
    expect(
      createCategorySchema.safeParse({ name: 'Áo Đầm', slug: 'ao-khoac' })
        .success,
    ).toBe(false);
    expect(updateCategorySchema.safeParse({ slug: 'ao-khoac' }).success).toBe(
      false,
    );
    expect(createCategorySchema.safeParse({ name: '!!!' }).success).toBe(false);
  });

  it('updates the slug when the category name changes', () => {
    expect(updateCategorySchema.parse({ name: '  Áo Đầm  ' })).toEqual({
      name: 'Áo Đầm',
      slug: 'ao-dam',
    });
    expect(updateCategorySchema.parse({ isActive: false })).toEqual({
      isActive: false,
    });
    expect(updateCategorySchema.safeParse({ name: '!!!' }).success).toBe(false);
  });

  it('requires a logo when creating a shop', () => {
    expect(createShopSchema.safeParse({ name: 'Closet' }).success).toBe(false);
    expect(
      createShopSchema.safeParse({ name: 'Closet', logoMediaId: null }).success,
    ).toBe(false);
  });

  it('does not allow updating shop status', () => {
    expect(updateShopSchema.safeParse({ status: 'ACTIVE' }).success).toBe(
      false,
    );
  });

  it('does not allow clearing the shop logo', () => {
    expect(updateShopSchema.safeParse({ logoMediaId: null }).success).toBe(
      false,
    );
    expect(updateShopSchema.safeParse({ name: 'Closet' }).success).toBe(true);
  });

  it('normalizes shop description and handles empty or null values', () => {
    expect(
      updateShopSchema.parse({ description: '   ' }).description,
    ).toBeNull();
    expect(
      updateShopSchema.parse({ description: null }).description,
    ).toBeUndefined();
    expect(
      createShopSchema.parse({
        name: 'Closet',
        logoMediaId: '0b8b4a7c-5a28-4ee3-90f6-62ba3c8f56c6',
        description: '  Secondhand items  ',
      }).description,
    ).toBe('Secondhand items');
    expect(
      createShopSchema.parse({
        name: 'Closet',
        description: null,
        logoMediaId: '0b8b4a7c-5a28-4ee3-90f6-62ba3c8f56c6',
      }).description,
    ).toBeUndefined();
  });

  it('validates login field types while strategies retain provider-specific credential checks', () => {
    expect(loginSchema.safeParse({ provider: 'UNKNOWN' }).success).toBe(false);
    expect(
      loginSchema.safeParse({
        provider: AuthProvider.CREDENTIALS,
        password: 123,
      }).success,
    ).toBe(false);
    expect(
      oauthLoginSchema.safeParse({ provider: AuthProvider.GOOGLE, token: {} })
        .success,
    ).toBe(false);
  });
});
