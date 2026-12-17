import { randomUUID } from 'node:crypto';

import type { ShippingService } from '@/infrastructure/shipping/shipping.service';
import type { StorageService } from '@/infrastructure/storage';
import { AuthProvider } from '@/modules/auth/enums';
import { AuthorizationService } from '@/modules/authorization/authorization.service';
import { ShopMemberRoleAssignment } from '@/modules/authorization/entities/shop-member-role-assignment.entity';
import { ShopRolePermission } from '@/modules/authorization/entities/shop-role-permission.entity';
import { ShopRole } from '@/modules/authorization/entities/shop-role.entity';
import type { MediaService } from '@/modules/media/media.service';
import { Order } from '@/modules/order/entities';
import { OrderDeliveryVerification } from '@/modules/order/entities/order-delivery-verification.entity';
import { ShopRating } from '@/modules/ratings/entities';
import { RatingsService } from '@/modules/ratings/ratings.service';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { ShopMember } from '@/modules/shop/entities';
import { ShopMemberRole } from '@/modules/shop/enums';
import { User } from '@/modules/user/entities';
import { UserRole, UserStatus } from '@/modules/user/enums';

import { createTestDatabase, type TestDatabase } from '../support/database';
import { createShopWithLogo } from '../support/shop-fixture';

describe('Verified Shop ratings (PostgreSQL)', () => {
  let database: TestDatabase;
  let ratings: RatingsService;
  const queryShipment = jest.fn();
  beforeAll(async () => {
    database = await createTestDatabase();
    const auth = new AuthorizationService(database.dataSource);
    ratings = new RatingsService(
      database.dataSource,
      auth,
      { createDownloadUrl: jest.fn() } as unknown as StorageService,
      { verifyMedia: jest.fn() } as unknown as MediaService,
      { query: queryShipment } as unknown as ShippingService,
    );
  });
  afterAll(async () => database?.destroy());
  async function fixture() {
    const db = database.dataSource;
    const createUser = (role = UserRole.USER) =>
      db.getRepository(User).save({
        email: `${randomUUID()}@test.local`,
        fullName: 'Rating actor',
        provider: AuthProvider.CREDENTIALS,
        status: UserStatus.ACTIVE,
        role,
      });
    const buyer = await createUser();
    const owner = await createUser();
    const staff = await createUser();
    const admin = await createUser(UserRole.ADMIN);
    const shop = await createShopWithLogo(db, { name: 'Rating shop' });
    for (const [user, memberRole] of [
      [owner, ShopMemberRole.OWNER],
      [staff, ShopMemberRole.STAFF],
    ] as const)
      await db
        .getRepository(ShopMember)
        .save({ userId: user.id, shopId: shop.id, memberRole });
    const deliveredAt = new Date(Date.now() - 3600000);
    const order = await db.getRepository(Order).save({
      checkoutOrderId: randomUUID(),
      buyerId: buyer.id,
      shopId: shop.id,
      shopName: shop.name,
      paymentMethod: 'COD',
      status: 'completed',
      subtotal: 100000,
      shippingFee: 0,
      total: 100000,
      sellerConfirmBy: new Date(),
      deliveryVerifiedAt: deliveredAt,
      address: {},
      items: [],
    });
    const proof = await db.getRepository(OrderDeliveryVerification).save({
      orderId: order.id,
      deliveredAt,
      disputeDeadlineAt: new Date(),
      actorId: admin.id,
      reason: 'Verified carrier',
      evidence: 'Signed carrier receipt',
    });
    const input = {
      orderId: order.id,
      stars: 1,
      comment: 'Bad experience',
      mediaIds: [],
    };
    return { db, buyer, owner, staff, admin, shop, order, proof, input };
  }
  it('keeps one buyer/Shop row through concurrent edits and durable histories/notices', async () => {
    const f = await fixture();
    await Promise.all([
      ratings.upsert(f.buyer.id, f.input),
      ratings.upsert(f.buyer.id, { ...f.input, stars: 2 }),
    ]);
    const rows = await f.db
      .getRepository(ShopRating)
      .findBy({ buyerId: f.buyer.id, shopId: f.shop.id });
    expect(rows).toHaveLength(1);
    expect(rows[0].stars).toBe(2);
  });
  it('requires delivery verification and preserves eligibility after dispute/return', async () => {
    const f = await fixture();
    await f.db.getRepository(OrderDeliveryVerification).delete(f.proof.id);
    await expect(ratings.upsert(f.buyer.id, f.input)).rejects.toThrow(
      'Verified delivery',
    );
    await f.db.getRepository(OrderDeliveryVerification).save(f.proof);
    await f.db.getRepository(Order).update(f.order.id, { status: 'dispute' });
    await expect(ratings.upsert(f.buyer.id, f.input)).resolves.toMatchObject({
      stars: 1,
    });
  });
  it('allows the same buyer to rate a GHN-confirmed delivery without an Admin record', async () => {
    const f = await fixture();
    await f.db.getRepository(OrderDeliveryVerification).delete(f.proof.id);
    await f.db.getRepository(Order).update(f.order.id, {
      status: 'delivered',
      deliveryVerifiedAt: null,
      deliveryObservedAt: f.proof.deliveredAt,
    });
    const shipment = await f.db.getRepository(Shipment).save({
      orderId: f.order.id,
      orderCode: 'GHNTEST123',
      input: { carrierShopId: 12 },
      quotedParcel: {},
      payload: {},
      state: 'BOOKED',
      codAmount: 100000,
    } as Partial<Shipment>);
    queryShipment.mockResolvedValue({
      orderCode: 'GHNTEST123',
      status: 'ready_to_pick',
      codAmount: 100000,
    });
    await expect(ratings.eligibility(f.buyer.id, f.order.id)).resolves.toEqual({
      eligible: false,
    });
    queryShipment.mockResolvedValue({
      orderCode: 'GHNTEST123',
      status: 'delivered',
      codAmount: 100000,
    });
    await expect(ratings.eligibility(f.buyer.id, f.order.id)).resolves.toEqual({
      eligible: true,
    });
    const review = await ratings.upsert(f.buyer.id, f.input);
    expect(queryShipment).toHaveBeenCalledWith(shipment.id, 12);
    const stored = await f.db
      .getRepository(ShopRating)
      .findOneByOrFail({ id: review.id });
    expect(stored.deliveryVerificationId).toBeNull();
    const order = await f.db
      .getRepository(Order)
      .findOneByOrFail({ id: f.order.id });
    expect(order.deliveryVerifiedAt).toBeNull();
  });
  it('denies implicit Staff reply and keeps Owner reply on buyer edits', async () => {
    const f = await fixture();
    const row = await ratings.upsert(f.buyer.id, f.input);
    await expect(ratings.reply(f.staff.id, row.id, 'Staff')).rejects.toThrow(
      'Shop rating reply permission required',
    );
    await ratings.reply(f.owner.id, row.id, 'We will improve');
    await ratings.reply(f.owner.id, row.id, 'Updated reply');
    const updated = await ratings.upsert(f.buyer.id, { ...f.input, stars: 2 });
    expect(updated.reply).toBe('Updated reply');
  });
  it('allows explicitly granted Staff replies and denies them immediately after revocation', async () => {
    const f = await fixture();
    const row = await ratings.upsert(f.buyer.id, f.input);
    const member = await f.db
      .getRepository(ShopMember)
      .findOneByOrFail({ userId: f.staff.id });
    const role = await f.db
      .getRepository(ShopRole)
      .save({ shopId: f.shop.id, name: 'Rating responder' });
    await f.db
      .getRepository(ShopMemberRoleAssignment)
      .save({ memberId: member.id, roleId: role.id });
    await f.db
      .getRepository(ShopRolePermission)
      .save({ roleId: role.id, permissionKey: 'rating.reply' });
    await expect(
      ratings.reply(f.staff.id, row.id, 'Authorized Staff reply'),
    ).resolves.toMatchObject({ reply: 'Authorized Staff reply' });
    await f.db.getRepository(ShopRolePermission).delete({ roleId: role.id });
    await expect(
      ratings.reply(f.staff.id, row.id, 'After revocation'),
    ).rejects.toThrow('Shop rating reply permission required');
  });
  it('updates one buyer/Shop rating when a legitimate later order becomes the basis', async () => {
    const f = await fixture();
    const original = await ratings.upsert(f.buyer.id, f.input);
    const laterOrder = await f.db.getRepository(Order).save({
      ...f.order,
      id: randomUUID(),
      checkoutOrderId: randomUUID(),
      orderCode: `RW-${randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`,
    });
    await f.db.getRepository(OrderDeliveryVerification).save({
      ...f.proof,
      id: randomUUID(),
      orderId: laterOrder.id,
    });
    const updated = await ratings.upsert(f.buyer.id, {
      ...f.input,
      orderId: laterOrder.id,
      stars: 5,
    });
    expect(updated.id).toBe(original.id);
    expect((await ratings.publicShop(f.shop.id)).summary).toMatchObject({
      count: 1,
      average: 5,
    });
    expect(
      await f.db
        .getRepository(ShopRating)
        .countBy({ shopId: f.shop.id, buyerId: f.buyer.id }),
    ).toBe(1);
  });
  it('requires active actors for edits', async () => {
    const f = await fixture();
    await ratings.upsert(f.buyer.id, f.input);
    await f.db
      .getRepository(User)
      .update(f.buyer.id, { status: UserStatus.INACTIVE });
    await expect(ratings.upsert(f.buyer.id, f.input)).rejects.toThrow(
      'Active user required',
    );
  });
});
