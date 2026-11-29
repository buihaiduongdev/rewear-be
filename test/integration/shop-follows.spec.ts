import { randomUUID } from 'node:crypto';

import { EntityNotFoundError } from 'typeorm';

import { Shop } from '@/modules/shop/entities';
import { ShopFollow } from '@/modules/shop/entities/shop-follow.entity';
import { ShopStatus } from '@/modules/shop/enums';
import { ShopService } from '@/modules/shop/shop.service';

import { adjudicationFixture } from '../support/adjudication-fixture';
import { createTestDatabase, type TestDatabase } from '../support/database';

describe('Follow Shop PostgreSQL', () => {
  let database: TestDatabase;
  let service: ShopService;
  beforeAll(async () => {
    database = await createTestDatabase();
    service = new ShopService(
      database.dataSource.getRepository(Shop),
      {} as never,
      database.dataSource,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );
  });
  afterAll(async () => database?.destroy());
  it('cleans follows when a Shop is deleted and safely handles missing targets', async () => {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    const shop = await db.manager.save(
      Shop,
      db.manager.create(Shop, { name: 'Temporary Shop' }),
    );
    await service.follow(f.buyer.id, shop.id);
    await db.manager.delete(Shop, shop.id);
    expect(
      await db.manager.countBy(ShopFollow, {
        userId: f.buyer.id,
        shopId: shop.id,
      }),
    ).toBe(0);
    await expect(service.followState(f.buyer.id, shop.id)).rejects.toThrow(
      EntityNotFoundError,
    );
    expect(await service.unfollow(f.buyer.id, shop.id)).toEqual({
      shopId: shop.id,
      following: false,
      followedAt: null,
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
        await service.listFollowedShops(other.buyer.id, {
          limit: 50,
          offset: 0,
        })
      ).totalCount,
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
    const first = await service.follow(f.buyer.id, f.shop.id);
    await db.manager.update(Shop, f.shop.id, { status: ShopStatus.INACTIVE });
    expect(await service.follow(f.buyer.id, f.shop.id)).toEqual(first);
    expect(
      (await service.listFollowedShops(f.buyer.id, { limit: 50, offset: 0 }))
        .items[0].shop.status,
    ).toBe('INACTIVE');
    await expect(service.follow(other.buyer.id, f.shop.id)).rejects.toThrow(
      EntityNotFoundError,
    );
    await service.unfollow(f.buyer.id, f.shop.id);
  });
});
