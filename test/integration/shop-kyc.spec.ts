import { randomUUID } from 'node:crypto';

import { StorageService } from '@/infrastructure/storage';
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
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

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
    const docs = [];
    for (const _slot of ['FRONT', 'BACK'] as const) {
      const ticket = await uploads.createUploadTicket(f.owner.id, {
        mimeType: 'image/jpeg',
        sizeBytes: 1024,
        visibility: 'private',
      });
      docs.push(ticket.id);
    }
    const input = {
      identity: {
        documentNumber: randomUUID()
          .replaceAll('-', '')
          .slice(0, 12)
          .replace(/[a-f]/g, '1'),
      },
      frontMediaId: docs[0],
      backMediaId: docs[1],
    };
    await expect(service.submit(f.owner.id, f.shop.id, input)).rejects.toThrow(
      'Connected GHN pickup location is required',
    );
    await db.getRepository(PickupLocation).save({
      shopId: f.shop.id,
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
    await expect(service.submit(f.owner.id, f.shop.id, input)).rejects.toThrow(
      'Connected GHN pickup location is required',
    );
    await db
      .getRepository(PickupLocation)
      .update({ shopId: f.shop.id }, { ghnSyncStatus: 'CONNECTED' });
    await expect(service.submit(f.owner.id, f.shop.id, input)).rejects.toThrow(
      'Connected GHN pickup location is required',
    );
    await db.getRepository(PickupLocation).update(
      { shopId: f.shop.id },
      {
        ghnSyncStatus: 'CONNECTED',
        ghnShopId: Math.floor(Math.random() * 1_000_000_000) + 1,
      },
    );
    const app = await service.submit(f.owner.id, f.shop.id, input);
    return { ...f, app, logo, input, docs };
  }

  it('reviews current shop/identity info and activates on approval', async () => {
    const f = await fixture();
    const db = database.dataSource;
    const submitted = f.app;
    expect(submitted.submittedAt).toBeInstanceOf(Date);
    const activeWithoutKyc = await adjudicationFixture(db);
    await expect(
      shops.findOne(activeWithoutKyc.shop.id),
    ).resolves.toMatchObject({
      ownerVerified: false,
    });
    await expect(service.findOne(f.buyer.id)).rejects.toThrow(
      /not found|Could not find/i,
    );
    await expect(service.download(f.docs[0], f.buyer.id)).rejects.toThrow(
      'not found',
    );

    const approved = await service.decide(f.admin.id, f.app.id, {
      outcome: 'APPROVED',
      reason: 'Original identity and supporting documents checked',
    });
    expect(approved.reviewedAt).toBeInstanceOf(Date);

    const shop = await db
      .getRepository(Shop)
      .findOneByOrFail({ id: f.shop.id });
    expect(shop.status).toBe(ShopStatus.ACTIVE);
    await expect(shops.findOne(f.shop.id)).resolves.toMatchObject({
      ownerVerified: true,
    });
    await expect(
      service.submit(f.owner.id, f.shop.id, f.input),
    ).rejects.toThrow('Could not find');
    expect(JSON.stringify(await service.findOne(f.shop.id))).not.toContain(
      'PRIVATE INTERNAL CHECK',
    );
  });

  it('allows an admin to review their own submitted KYC', async () => {
    const f = await fixture();
    await database.dataSource.getRepository(User).update(f.owner.id, {
      role: UserRole.ADMIN,
    });
    await expect(
      service.decide(f.owner.id, f.app.id, {
        outcome: 'APPROVED',
        reason: 'Identity checked',
      }),
    ).resolves.toMatchObject({ reviewedById: f.owner.id });
  });

  it('allows shop edits before approval and retires replaced logos', async () => {
    const f = await fixture();
    const db = database.dataSource;
    await expect(
      shops.update(f.shop.id, f.owner.id, { name: 'Edited while inactive' }),
    ).resolves.toMatchObject({ name: 'Edited while inactive' });

    await service.decide(f.admin.id, f.app.id, {
      outcome: 'REJECTED',
      reason: 'Update shop name and logo clarity',
    });
    await expect(
      service.decide(f.admin.id, f.app.id, {
        outcome: 'APPROVED',
        reason: 'Already reviewed',
      }),
    ).rejects.toMatchObject({ name: 'EntityNotFoundError' });

    const newLogoTicket = await uploads.createUploadTicket(f.owner.id, {
      mimeType: 'image/jpeg',
      sizeBytes: 1024,
      visibility: 'public',
    });
    await shops.update(f.shop.id, f.owner.id, {
      name: 'Updated Supplement Shop',
      logoMediaId: newLogoTicket.id,
    });

    const oldLogo = await db
      .getRepository(Media)
      .findOneByOrFail({ id: f.logo.id });
    expect(oldLogo.isAttached).toBe(false);
    expect(oldLogo.retiredAt).toBeInstanceOf(Date);

    const replacement = await uploads.createUploadTicket(f.owner.id, {
      mimeType: 'image/jpeg',
      sizeBytes: 1024,
      visibility: 'private',
    });
    const resubmitted = await service.submit(f.owner.id, f.shop.id, {
      ...f.input,
      frontMediaId: replacement.id,
    });
    expect(resubmitted.submittedAt).toBeInstanceOf(Date);
    expect(resubmitted.documents.map((doc) => doc.id)).toContain(
      replacement.id,
    );
    const oldImage = await db.getRepository(Media).findOneByOrFail({
      id: f.docs[0],
    });
    expect(oldImage.retiredAt).toBeInstanceOf(Date);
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
      logoMediaId: logo.id,
    });
    expect(pending.status).toBe(ShopStatus.INACTIVE);
    await expect(shops.findOne(pending.id)).rejects.toThrow('Could not find');

    const products = new ProductService(
      db.getRepository(Product),
      db.getRepository(Category),
      db,
      storage as never,
      {} as never,
    );
    const category = await db.getRepository(Category).save({
      name: 'KYC test',
      slug: randomUUID(),
      isActive: true,
      requiredMeasurements: [],
    });
    await expect(
      products.create(f.buyer.id, {
        shopId: pending.id,
        categoryId: category.id,
      }),
    ).rejects.toThrow('Could not find');
  });

  it('allows admins to view submitted identity images', async () => {
    const f = await fixture();
    await expect(
      service.download(f.docs[0], undefined, true),
    ).resolves.toHaveProperty('url');
    await expect(
      service.download(f.docs[1], f.shop.id),
    ).resolves.toHaveProperty('url');
    await database.dataSource.getRepository(Media).update(f.docs[0], {
      retiredAt: new Date(),
    });
    await expect(service.download(f.docs[0], f.shop.id)).rejects.toThrow(
      'Identity document not found',
    );
    await database.dataSource.getRepository(Media).update(f.docs[1], {
      visibility: 'public',
    });
    await expect(service.download(f.docs[1], f.shop.id)).rejects.toThrow(
      'Identity document not found',
    );
  });
});
