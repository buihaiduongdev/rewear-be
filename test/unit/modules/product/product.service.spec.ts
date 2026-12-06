import { BadRequestException, ConflictException } from '@nestjs/common';

import { paginate } from 'nestjs-paginate';
import type { DataSource, EntityManager, Repository } from 'typeorm';
import z from 'zod';

import { Category } from '@/modules/category/entities';
import { ProductModeration } from '@/modules/product-moderation/entities';
import { moderateProductSchema } from '@/modules/product-moderation/product-moderation.schema';
import { ProductModerationService } from '@/modules/product-moderation/product-moderation.service';
import { Product } from '@/modules/product/entities';
import { ProductCondition, ProductStatus } from '@/modules/product/enums';
import { ProductService } from '@/modules/product/product.service';
import {
  createProductSchema,
  suggestDescriptionResponseSchema,
  suggestDescriptionSchema,
  updateProductStatusSchema,
} from '@/modules/product/schemas';

jest.mock('nestjs-paginate', () => ({
  ...jest.requireActual<typeof import('nestjs-paginate')>('nestjs-paginate'),
  paginate: jest.fn(),
}));

const mockedPaginate = paginate as jest.MockedFunction<typeof paginate>;

describe('Product lifecycle boundaries', () => {
  const service = new ProductService(
    {} as Repository<Product>,
    {} as Repository<Category>,
    {} as DataSource,
    { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
    { record: jest.fn() } as never,
  );

  it.each([
    ProductStatus.HELD,
    ProductStatus.SOLD,
    ProductStatus.SUSPENDED,
    ProductStatus.PENDING_REVIEW,
  ])('blocks edits while %s', (status) => {
    expect(() =>
      service.assertEditable(Object.assign(new Product(), { status })),
    ).toThrow(ConflictException);
  });

  it('requires a shop and category for a draft and forbids seller-controlled lifecycle fields', () => {
    const shopId = '7ecf9b7f-fcd2-4ab2-8768-c17773433b68';
    const categoryId = '0a624224-15b1-45ac-8d54-1f44d76d4314';
    expect(createProductSchema.safeParse({ shopId }).success).toBe(false);
    expect(
      createProductSchema.safeParse({ shopId, categoryId: null }).success,
    ).toBe(false);
    expect(createProductSchema.parse({ shopId, categoryId })).toEqual({
      shopId,
      categoryId,
    });
    expect(createProductSchema.safeParse({ revision: 10 }).success).toBe(false);
    expect(
      updateProductStatusSchema.safeParse({ status: 'SOLD' }).success,
    ).toBe(false);
    expect(
      updateProductStatusSchema.safeParse({ status: 'HELD' }).success,
    ).toBe(false);
  });

  it('requires a current revision and a nonblank rejection reason', () => {
    expect(
      moderateProductSchema.safeParse({ version: 1, decision: 'REJECT' })
        .success,
    ).toBe(false);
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
        reason: ' Thiếu ảnh ',
      }).reason,
    ).toBe('Thiếu ảnh');
  });
});

describe('ProductService.update re-moderation', () => {
  const makePublishedProduct = (status: ProductStatus): Product =>
    Object.assign(new Product(), {
      id: '11111111-1111-4111-8111-111111111111',
      shopId: '22222222-2222-4222-8222-222222222222',
      categoryId: '33333333-3333-4333-8333-333333333333',
      title: 'Vintage Denim Jacket',
      description: 'Clean vintage jacket in great condition',
      condition: ProductCondition.GOOD,
      size: 'M',
      color: 'Blue',
      brand: 'Levis',
      price: 250000,
      measurements: {},
      defects: [],
      shippingPackage: null,
      repairs: null,
      status,
    });

  const createServiceForUpdate = (
    product: Product,
    moderation: ProductModeration | null,
  ) => {
    const manager = {
      findOneOrFail: jest.fn().mockResolvedValue(product),
      findOneBy: jest.fn().mockResolvedValue(moderation),
      create: jest.fn((_entity, data) => data),
      merge: jest.fn((_entity, target, data) => Object.assign(target, data)),
      save: jest.fn((_entity, data) => Promise.resolve(data)),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
    } as unknown as EntityManager;

    const dataSource = {
      transaction: jest.fn((cb: (m: EntityManager) => Promise<unknown>) =>
        cb(manager),
      ),
    } as unknown as DataSource;

    const service = new ProductService(
      {} as Repository<Product>,
      {} as Repository<Category>,
      dataSource,
      { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
      new ProductModerationService(
        {} as never,
        dataSource,
        {} as never,
        {} as never,
      ),
    );

    jest.spyOn(service, 'findManaged').mockResolvedValue({
      ...product,
      shop: { ...product.shop, logoUrl: null },
      coverUrl: null,
      mediaCount: 3,
    });

    return { service, manager };
  };

  it.each([ProductStatus.ACTIVE, ProductStatus.HIDDEN])(
    'moves %s listing back to PENDING_REVIEW when only price is edited',
    async (status) => {
      const product = makePublishedProduct(status);
      const moderation = Object.assign(new ProductModeration(), {
        productId: product.id,
        version: 1,
        reason: null,
      });
      const { service, manager } = createServiceForUpdate(product, moderation);

      await service.update(
        product.id,
        'seller-1',
        { price: 320000 },
        product.shopId,
      );

      expect(product.price).toBe(320000);
      expect(product.status).toBe(ProductStatus.PENDING_REVIEW);
      expect(moderation.version).toBe(2);
      expect(moderation.reason).toBeNull();
      expect(manager.save).toHaveBeenCalledWith(ProductModeration, moderation);
      expect(manager.save).toHaveBeenCalledWith(Product, product);
    },
  );

  it('scopes product updates to the current shop', async () => {
    const product = makePublishedProduct(ProductStatus.DRAFT);
    const { service, manager } = createServiceForUpdate(product, null);
    await service.update(
      product.id,
      'seller-1',
      { price: 280000 },
      product.shopId,
    );
    expect(manager.findOneOrFail).toHaveBeenCalledWith(Product, {
      where: { id: product.id, shopId: product.shopId },
      lock: { mode: 'pessimistic_write' },
    });
  });

  it('rejects non-positive price edits on published listings', async () => {
    const product = makePublishedProduct(ProductStatus.ACTIVE);
    const { service } = createServiceForUpdate(product, null);

    await expect(
      service.update(product.id, 'seller-1', { price: 0 }, product.shopId),
    ).rejects.toThrow(BadRequestException);
    expect(product.status).toBe(ProductStatus.ACTIVE);
  });

  it('keeps DRAFT listing in DRAFT when price is edited', async () => {
    const product = makePublishedProduct(ProductStatus.DRAFT);
    const { service, manager } = createServiceForUpdate(product, null);

    await service.update(
      product.id,
      'seller-1',
      { price: 280000 },
      product.shopId,
    );

    expect(product.price).toBe(280000);
    expect(product.status).toBe(ProductStatus.DRAFT);
    expect(manager.update).toHaveBeenCalledWith(
      ProductModeration,
      { productId: product.id },
      { reason: null },
    );
  });

  it('re-moderates ACTIVE listing when price is unchanged', async () => {
    const product = makePublishedProduct(ProductStatus.ACTIVE);
    const { service, manager } = createServiceForUpdate(product, null);

    await service.update(
      product.id,
      'seller-1',
      { price: 250000 },
      product.shopId,
    );

    expect(product.status).toBe(ProductStatus.PENDING_REVIEW);
    expect(manager.save).toHaveBeenCalled();
  });
});

describe('ProductService.findAll shop region filter', () => {
  beforeEach(() => {
    mockedPaginate.mockReset();
    mockedPaginate.mockResolvedValue({
      data: [],
      meta: {} as never,
      links: {} as never,
    });
  });

  const createQueryBuilderMock = () => ({
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
  });

  it('returns cover and media count from product relations', async () => {
    const qb = createQueryBuilderMock();
    const product = {
      id: 'product-1',
      shop: { logoMedia: null },
      media: [
        { role: 'COVER', media: { storageKey: 'cover.jpg' } },
        { role: 'GALLERY', media: { storageKey: 'other.jpg' } },
      ],
    };
    mockedPaginate.mockResolvedValue({
      data: [product],
      meta: {} as never,
      links: {} as never,
    } as never);
    const service = new ProductService(
      { createQueryBuilder: jest.fn().mockReturnValue(qb) } as never,
      {} as never,
      { manager: {} } as DataSource,
      { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
      { record: jest.fn() } as never,
    );
    const result = await service.findAll({ path: '/api/products' });
    expect(result.data[0]).toMatchObject({
      coverUrl: 'https://public.test/cover.jpg',
      mediaCount: 2,
    });
  });

  it('filters managed products by the current shop', async () => {
    const qb = createQueryBuilderMock();
    const productRepo = {
      createQueryBuilder: jest.fn().mockReturnValue(qb),
    } as unknown as Repository<Product>;
    const service = new ProductService(
      productRepo,
      {} as Repository<Category>,
      { manager: {} } as DataSource,
      { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
      { record: jest.fn() } as never,
    );
    await service.findMine('shop-1', { path: '/api/products/me' });
    expect(qb.where).toHaveBeenCalledWith('product.shopId = :shopId', {
      shopId: 'shop-1',
    });
  });

  it('passes the shop province filter to paginate', async () => {
    const qb = createQueryBuilderMock();
    const productRepo = {
      createQueryBuilder: jest.fn().mockReturnValue(qb),
    } as unknown as Repository<Product>;
    const service = new ProductService(
      productRepo,
      {} as Repository<Category>,
      { manager: {} } as DataSource,
      { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
      { record: jest.fn() } as never,
    );
    const query = {
      path: '/api/products',
      filter: { 'shop.pickupLocation.provinceId': '202' },
    };
    await service.findAll(query);
    expect(mockedPaginate).toHaveBeenCalledWith(
      query,
      qb,
      expect.objectContaining({
        filterableColumns: expect.objectContaining({
          'shop.pickupLocation.provinceId': expect.any(Array),
        }),
      }),
    );
  });

  it('exports JSON-schema-compatible OpenAPI schemas', () => {
    for (const schema of [
      suggestDescriptionSchema,
      suggestDescriptionResponseSchema,
    ]) {
      expect(() => z.toJSONSchema(schema, { io: 'input' })).not.toThrow();
    }
  });
});
