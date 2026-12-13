import { randomUUID } from 'node:crypto';

import { EntityNotFoundError } from 'typeorm';

import { Media } from '@/modules/media/entities';
import { MediaType } from '@/modules/media/enums';
import { Shop } from '@/modules/shop/entities';
import { ShopFollow } from '@/modules/shop/entities/shop-follow.entity';
import { ShopStatus } from '@/modules/shop/enums';
import { ShopService } from '@/modules/shop/shop.service';

import { adjudicationFixture } from '../support/adjudication-fixture';
import { createTestDatabase, type TestDatabase } from '../support/database';
import { createShopWithLogo } from '../support/shop-fixture';

describe('Follow Shop PostgreSQL', () => {
  let database: TestDatabase;
  let service: ShopService;
  beforeAll(async () => {
    database = await createTestDatabase();
    service = new ShopService(
      database.dataSource.getRepository(Shop),
      {} as never,
      {} as never,
      {} as never,
      { getPublicUrl: (key: string) => `https://public.test/${key}` } as never,
      {} as never,
    );
  });
  afterAll(async () => database?.destroy());
  it('requires a logo on every shop', async () => {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    await expect(
      db.query('UPDATE shops SET "logoMediaId" = NULL WHERE id = $1', [
        f.shop.id,
      ]),
    ).rejects.toMatchObject({ code: '23502' });
    await expect(
      db.getRepository(Media).delete({ id: f.shop.logoMediaId }),
    ).rejects.toMatchObject({
      // PostgreSQL 18 reports ON DELETE RESTRICT as restrict_violation.
      code: expect.stringMatching(/^(23503|23001)$/),
    });
    await expect(
      db.getRepository(Media).existsBy({ id: f.shop.logoMediaId }),
    ).resolves.toBe(true);
  });
  it('includes the followed shop logo', async () => {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    const logo = await db.getRepository(Media).save({
      uploadedById: f.owner.id,
      storageKey: `logo/${randomUUID()}.jpg`,
      visibility: 'public',
      mediaType: MediaType.IMAGE,
      mimeType: 'image/jpeg',
      sizeBytes: 100,
      isAttached: true,
    });
    await db.getRepository(Shop).update(f.shop.id, { logoMediaId: logo.id });
    await service.follow(f.buyer.id, f.shop.id);
    const result = await service.findFollowedShops(f.buyer.id, {
      path: '/users/me/followed-shops',
    });
    expect(result.data[0].shop.logoUrl).toBe(
      `https://public.test/${logo.storageKey}`,
    );
  });
  it('cleans follows when a Shop is deleted and safely handles missing targets', async () => {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    const shop = await createShopWithLogo(db, { name: 'Temporary Shop' });
    await service.follow(f.buyer.id, shop.id);
    await db.manager.delete(Shop, shop.id);
    expect(
      await db.manager.countBy(ShopFollow, {
        userId: f.buyer.id,
        shopId: shop.id,
      }),
    ).toBe(0);
    await expect(service.followState(f.buyer.id, shop.id)).resolves.toEqual({
      shopId: shop.id,
      following: false,
    });
    expect(await service.unfollow(f.buyer.id, shop.id)).toEqual({
      shopId: shop.id,
      following: false,
    });
    await expect(service.follow(f.buyer.id, randomUUID())).rejects.toThrow(
      EntityNotFoundError,
    );
  });
  it('follows once concurrently, preserves original time and scopes state/list/remove to actor', async () => {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    const other = await adjudicationFixture(db);
    const [a, b] = await Promise.all([
      service.follow(f.buyer.id, f.shop.id),
      service.follow(f.buyer.id, f.shop.id),
    ]);
    expect(a).toEqual(b);
    expect(a.following).toBe(true);
    expect(
      await db.manager.countBy(ShopFollow, {
        userId: f.buyer.id,
        shopId: f.shop.id,
      }),
    ).toBe(1);
    expect(
      (
        await service.findFollowedShops(other.buyer.id, {
          path: '',
          limit: 50,
        })
      ).meta.totalItems,
    ).toBe(0);
    await service.unfollow(other.buyer.id, f.shop.id);
    expect((await service.followState(f.buyer.id, f.shop.id)).following).toBe(
      true,
    );
    await service.unfollow(f.buyer.id, f.shop.id);
    await service.unfollow(f.buyer.id, f.shop.id);
    expect((await service.followState(f.buyer.id, f.shop.id)).following).toBe(
      false,
    );
  });
  it('keeps followed inactive Shops removable and rejects a new inactive follow', async () => {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    const other = await adjudicationFixture(db);
    await service.follow(f.buyer.id, f.shop.id);
    await db.manager.update(Shop, f.shop.id, { status: ShopStatus.INACTIVE });
    expect((await service.followState(f.buyer.id, f.shop.id)).following).toBe(
      true,
    );
    expect(
      (await service.followState(other.buyer.id, f.shop.id)).following,
    ).toBe(false);
    expect(
      (await service.findFollowedShops(f.buyer.id, { path: '', limit: 50 }))
        .data[0].shop.status,
    ).toBe('INACTIVE');
    await expect(service.follow(other.buyer.id, f.shop.id)).rejects.toThrow(
      EntityNotFoundError,
    );
    await service.unfollow(f.buyer.id, f.shop.id);
  });
});
