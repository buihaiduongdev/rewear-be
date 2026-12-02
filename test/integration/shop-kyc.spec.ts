import { randomUUID } from 'node:crypto';

import { StorageService } from '@/infrastructure/storage';
import { AuthorizationService } from '@/modules/authorization/authorization.service';
import { ShopRoleService } from '@/modules/authorization/shop-role.service';
import { Category } from '@/modules/category/entities';
import { OutboxService } from '@/modules/event/outbox.service';
import { Media } from '@/modules/media/entities';
import { MediaType } from '@/modules/media/enums';
import { MediaService } from '@/modules/media/media.service';
import { Product } from '@/modules/product/entities';
import { ProductService } from '@/modules/product/product.service';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { ShopKyc } from '@/modules/shop-kyc/entities';
import { ShopKycService } from '@/modules/shop-kyc/shop-kyc.service';
import { Shop, ShopMember } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';
import { ShopService } from '@/modules/shop/shop.service';

import { adjudicationFixture } from '../support/adjudication-fixture';
import { createTestDatabase } from '../support/database';

describe('Shop Owner application (PostgreSQL)', () => {
  let database: Awaited<ReturnType<typeof createTestDatabase>>;
  let service: ShopKycService;
  let shops: ShopService;
  let uploads: MediaService;

  const storage = {
    getPublicUrl: (key: string) => `https://public.test/${key}`,
    assertConfigured: jest.fn(),
    createUploadTicket: jest.fn(async () => ({
      key: `uploads/${randomUUID()}.jpg`,
      uploadUrl: 'https://private.test/put',
      method: 'PUT',
      headers: { 'If-None-Match': '*' },
      expiresAt: new Date(Date.now() + 60000),
    })),
    getObjectMetadata: jest.fn(async () => ({
      eTag: 'immutable',
      contentType: 'image/jpeg',
      sizeBytes: 1024,
    })),
    createDownloadUrl: jest.fn(async () => ({
      url: 'https://private.test/read',
      headers: { 'If-Match': 'immutable' },
      expiresAt: new Date(Date.now() + 60000),
    })),
  };

  beforeAll(async () => {
    database = await createTestDatabase();
    const db = database.dataSource;
    uploads = new MediaService(
      db.getRepository(Media),
      storage as unknown as StorageService,
      {
        storage: {
          allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
          maxSizeBytes: 10 * 1024 * 1024,
        },
      } as never,
    );
    const outbox = new OutboxService();
    service = new ShopKycService(
      db.getRepository(ShopKyc),
      storage as unknown as StorageService,
      uploads,
      outbox,
    );
    shops = new ShopService(
      db.getRepository(Shop),
      db.getRepository(ShopMember),
      new ShopRoleService(db),
      uploads,
      storage as unknown as StorageService,
      outbox,
    );
  });

  afterAll(async () => database?.destroy());

  async function fixture() {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    const logo = await db.getRepository(Media).save({
      uploadedById: f.owner.id,
      storageKey: `logos/${randomUUID()}.jpg`,
      visibility: 'public',
      mediaType: MediaType.IMAGE,
      mimeType: 'image/jpeg',
      sizeBytes: 1024,
      isAttached: true,
    });
    await db.getRepository(Shop).update(
      { id: f.shop.id },
      {
        status: ShopStatus.INACTIVE,
        logoMediaId: logo.id,
      },
    );
    const pickup = await db.getRepository(PickupLocation).save({
      shopId: f.shop.id,
      ghnShopId: Math.floor(Math.random() * 1_000_000_000) + 1,
      ghnSyncStatus: 'CONNECTED',
      contactName: 'Owner pickup',
      phone: '0901234567',
      addressLine1: '12 Test street',
      provinceId: 201,
      districtId: 1485,
      districtName: 'District',
      provinceName: 'Province',
      wardCode: '001',
      wardName: 'Ward',
    });
    return { ...f, pickup, logo, input: await inputFor(f.owner.id) };
  }

  async function inputFor(ownerId: string) {
    const tickets = await Promise.all(
      ['image/jpeg', 'image/png'].map((mimeType) =>
        uploads.createUploadTicket(ownerId, {
          mimeType,
          sizeBytes: 1024,
          visibility: 'private',
        }),
      ),
    );
    return {
      identity: { documentNumber: '000000000001' },
      frontMediaId: tickets[0].mediaId,
      backMediaId: tickets[1].mediaId,
    };
  }

  it('reviews current shop/identity info and activates on approval', async () => {
    const f = await fixture();
    const db = database.dataSource;
    const submitted = await service.submit(f.owner.id, f.shop.id, f.input);
    expect(submitted.submittedAt).toBeInstanceOf(Date);
    await expect(
      service.detail(submitted.id, false, f.buyer.id),
    ).rejects.toThrow(/not found|Could not find/i);
    await expect(
      service.download(f.input.frontMediaId, f.buyer.id),
    ).rejects.toThrow('not found');
    await expect(
      service.submit(f.owner.id, f.shop.id, f.input),
    ).resolves.toMatchObject({
      id: submitted.id,
      submittedAt: submitted.submittedAt,
    });

    const approved = await service.decide(f.owner.id, submitted.id, {
      outcome: 'APPROVED',
      reason: 'Original identity and supporting documents checked',
    });
    expect(approved.reviewedAt).toBeInstanceOf(Date);

    const shop = await db
      .getRepository(Shop)
      .findOneByOrFail({ id: f.shop.id });
    expect(shop.status).toBe(ShopStatus.ACTIVE);
    await expect(
      service.submit(f.owner.id, f.shop.id, f.input),
    ).rejects.toThrow('Could not find');
    expect(
      JSON.stringify(await service.detail(submitted.id, false, f.shop.id)),
    ).not.toContain('PRIVATE INTERNAL CHECK');
  });

  it('allows shop edits before approval and retires replaced logos', async () => {
    const f = await fixture();
    const db = database.dataSource;
    const submitted = await service.submit(f.owner.id, f.shop.id, f.input);

    await expect(
      shops.update(f.shop.id, f.owner.id, { name: 'Edited while inactive' }),
    ).resolves.toMatchObject({ name: 'Edited while inactive' });

    await service.decide(f.admin.id, submitted.id, {
      outcome: 'REJECTED',
      reason: 'Update shop name and logo clarity',
    });

    const newLogoTicket = await uploads.createUploadTicket(f.owner.id, {
      mimeType: 'image/jpeg',
      sizeBytes: 1024,
      visibility: 'public',
    });
    await shops.update(f.shop.id, f.owner.id, {
      name: 'Updated Supplement Shop',
      logoMediaId: newLogoTicket.mediaId,
    });

    const oldLogo = await db
      .getRepository(Media)
      .findOneByOrFail({ id: f.logo.id });
    expect(oldLogo.isAttached).toBe(false);
    expect(oldLogo.retiredAt).toBeInstanceOf(Date);

    await expect(
      service.decide(f.admin.id, submitted.id, {
        outcome: 'APPROVED',
        reason: 'Stale decision',
      }),
    ).rejects.toThrow('KYC is not awaiting review');

    const next = await inputFor(f.owner.id);
    const resubmitted = await service.submit(f.owner.id, f.shop.id, next);
    expect(resubmitted).toMatchObject({
      id: submitted.id,
      reason: null,
      reviewedAt: null,
    });
    expect(resubmitted.documents.map(({ id }) => id)).toEqual([
      next.frontMediaId,
      next.backMediaId,
    ]);
    await expect(
      service.download(f.input.frontMediaId, f.shop.id),
    ).rejects.toThrow('not found');
    const retired = await db
      .getRepository(Media)
      .findOneByOrFail({ id: f.input.frontMediaId });
    expect(retired).toMatchObject({
      isAttached: false,
      retiredAt: expect.any(Date),
    });
  });

  it('keeps a newly created Shop private and prevents status and draft-product approval bypass', async () => {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    const logo = await uploads.createUploadTicket(f.buyer.id, {
      mimeType: 'image/jpeg',
      sizeBytes: 1024,
      visibility: 'public',
    });
    const pending = await shops.create(f.buyer.id, {
      name: 'New applicant Shop',
      logoMediaId: logo.mediaId,
    });
    expect(pending.status).toBe(ShopStatus.INACTIVE);
    await expect(shops.findOne(pending.id)).rejects.toThrow('Could not find');

    const products = new ProductService(
      db.getRepository(Product),
      db.getRepository(Category),
      db.getRepository(Shop),
      db.getRepository(ShopMember),
      db,
      new AuthorizationService(db),
      storage as never,
      new OutboxService(),
    );
    await expect(
      products.create(f.buyer.id, { shopId: pending.id }),
    ).rejects.toThrow('Shop is not active');
  });

  it('requires connected pickup and rolls back if an image belongs to another account', async () => {
    const f = await fixture();
    const db = database.dataSource;
    await db
      .getRepository(PickupLocation)
      .update(f.pickup.id, { ghnSyncStatus: 'STALE' });
    await expect(
      service.submit(f.owner.id, f.shop.id, f.input),
    ).rejects.toThrow('Connect the shop pickup address');
    await expect(
      service.download(f.input.frontMediaId, undefined, true),
    ).rejects.toThrow('not found');
    expect(await db.getRepository(ShopKyc).countBy({ shopId: f.shop.id })).toBe(
      0,
    );

    await db
      .getRepository(PickupLocation)
      .update(f.pickup.id, { ghnSyncStatus: 'CONNECTED' });
    const otherInput = await inputFor(f.buyer.id);
    await expect(
      service.submit(f.owner.id, f.shop.id, {
        ...f.input,
        backMediaId: otherInput.backMediaId,
      }),
    ).rejects.toThrow('Upload ticket');
    const front = await db
      .getRepository(Media)
      .findOneByOrFail({ id: f.input.frontMediaId });
    expect(front.isAttached).toBe(false);

    await service.submit(f.owner.id, f.shop.id, f.input);
    await expect(
      service.download(f.input.frontMediaId, undefined, true),
    ).resolves.toHaveProperty('url');
  });

  it('serializes two admin decisions for the same pending application', async () => {
    const f = await fixture();
    const submitted = await service.submit(f.owner.id, f.shop.id, f.input);
    const outcomes = await Promise.allSettled([
      service.decide(f.admin.id, submitted.id, {
        outcome: 'APPROVED',
        reason: 'Verified',
      }),
      service.decide(f.admin.id, submitted.id, {
        outcome: 'REJECTED',
        reason: 'Rejected',
      }),
    ]);
    expect(outcomes.map(({ status }) => status).sort()).toEqual([
      'fulfilled',
      'rejected',
    ]);
  });
});
