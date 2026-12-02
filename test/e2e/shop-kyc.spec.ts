import { randomUUID } from 'node:crypto';

import { BullRegistrar, getQueueToken } from '@nestjs/bullmq';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';

import request from 'supertest';
import { DataSource } from 'typeorm';

import { AppModule } from '@/app.module';
import { AllExceptionsFilter } from '@/common/filters/all-exception.filter';
import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';
import { QUEUE_NAMES } from '@/infrastructure/queue/queue.constants';
import { StorageService } from '@/infrastructure/storage';
import { CoinRewardWorker } from '@/modules/coins/coin-reward.worker';
import { DisputeWorker } from '@/modules/dispute/dispute.worker';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxEvent } from '@/modules/event/entities/outbox-event.entity';
import { Media } from '@/modules/media/entities';
import { MediaType } from '@/modules/media/enums';
import { Notification } from '@/modules/notifications/entities';
import { NotificationEventProcessor } from '@/modules/notifications/notification-event.processor';
import { OrderSettlementWorker } from '@/modules/order/order-settlement.worker';
import { OrderWorker } from '@/modules/order/order.worker';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { ShipmentWorker } from '@/modules/shipment/shipment.worker';
import { ShopMember } from '@/modules/shop/entities';
import { ShopMemberRole } from '@/modules/shop/enums';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import { adjudicationFixture } from '../support/adjudication-fixture';
import { createTestDatabase } from '../support/database';

describe('Shop KYC HTTP', () => {
  let app: INestApplication;
  let db: DataSource;
  let f: Awaited<ReturnType<typeof adjudicationFixture>>;
  let stranger: User;
  let token: (user: User) => string;
  let shopId: string;
  let kycId: string;
  const docs: string[] = [];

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
    const database = await createTestDatabase();
    await database.destroy();
    let builder = Test.createTestingModule({ imports: [AppModule] });
    for (const worker of [
      OrderWorker,
      OrderSettlementWorker,
      ShipmentWorker,
      DisputeWorker,
      CoinRewardWorker,
    ])
      builder = builder.overrideProvider(worker).useValue({});
    builder = builder.overrideProvider(BullRegistrar).useValue({});
    for (const queue of [
      QUEUE_NAMES.DOMAIN_EVENTS,
      QUEUE_NAMES.EMAIL_NOTIFICATIONS,
    ]) {
      builder = builder
        .overrideProvider(getQueueToken(queue))
        .useValue({ add: jest.fn(), addBulk: jest.fn() });
    }
    const module = await builder
      .overrideProvider(StorageService)
      .useValue(storage)
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useLogger(false);
    app.useGlobalInterceptors(new TransformInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
    db = app.get(DataSource);
    f = await adjudicationFixture(db);
    stranger = (await adjudicationFixture(db)).buyer;
    token = (user) =>
      app
        .get(JwtService)
        .sign({ sub: user.id }, { secret: process.env.JWT_ACCESS_SECRET });
  });

  afterAll(async () => app?.close());

  it('creates a pending Shop, blocks public sale/activation, and requires its current Owner for KYC', async () => {
    const server = app.getHttpServer();
    await request(server).get('/api/shop-kyc/mine').expect(401);
    await request(server)
      .get('/api/shops/me')
      .auth(token(f.buyer), { type: 'bearer' })
      .expect(404);
    const logo = await db.getRepository(Media).save({
      uploadedById: f.buyer.id,
      storageKey: `logos/${randomUUID()}.jpg`,
      visibility: 'public',
      mediaType: MediaType.IMAGE,
      mimeType: 'image/jpeg',
      sizeBytes: 1024,
      isAttached: false,
    });
    const created = await request(server)
      .post('/api/shops')
      .auth(token(f.buyer), { type: 'bearer' })
      .send({
        name: 'Pending KYC Shop',
        logoMediaId: logo.id,
      })
      .expect(201);
    shopId = created.body.data.id;
    expect(created.body.data.status).toBe('INACTIVE');
    const mine = await request(server)
      .get('/api/shops/me')
      .auth(token(f.buyer), { type: 'bearer' })
      .expect(200);
    expect(mine.body.data).toMatchObject({
      shopId,
      memberRole: 'OWNER',
      shop: { id: shopId, status: 'INACTIVE' },
    });
    expect(mine.body.data.shop.logoUrl).toBeTruthy();
    await request(server).get(`/api/shops/${shopId}`).expect(404);
    await request(server)
      .patch(`/api/shops/${shopId}`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .send({ status: 'ACTIVE' })
      .expect(400);
    await request(server)
      .post(`/api/shops/${shopId}/kyc`)
      .set('X-Shop-Id', shopId)
      .auth(token(stranger), { type: 'bearer' })
      .expect(403);
    await request(server)
      .post(`/api/shops/${shopId}/kyc`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .send({})
      .expect(400);
    await db.getRepository(PickupLocation).save({
      shopId,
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
  });

  it('keeps identity uploads private, allows shop edits, and rejects injected fields', async () => {
    const server = app.getHttpServer();
    await db
      .getRepository(ShopMember)
      .save({ shopId, userId: stranger.id, memberRole: ShopMemberRole.STAFF });
    for (const mimeType of ['image/jpeg', 'image/png']) {
      const ticket = await request(server)
        .post('/api/media/upload-ticket')
        .auth(token(f.buyer), { type: 'bearer' })
        .send({
          mimeType,
          sizeBytes: 1024,
          visibility: 'private',
        })
        .expect(201);
      docs.push(ticket.body.data.id);
    }
    await request(server)
      .get(`/api/shops/${f.shop.id}/kyc/documents/${docs[0]}/download`)
      .set('X-Shop-Id', f.shop.id)
      .auth(token(f.owner), { type: 'bearer' })
      .expect(404);
    await request(server)
      .get(`/api/shops/${shopId}/kyc/documents/${docs[0]}/download`)
      .set('X-Shop-Id', shopId)
      .auth(token(stranger), { type: 'bearer' })
      .expect(403);
    await request(server)
      .get(`/api/shop-kyc/admin/documents/${docs[0]}/download`)
      .auth(token(f.admin), { type: 'bearer' })
      .expect(404);

    const input = {
      identity: {
        documentNumber: '012345678901',
      },
      frontMediaId: docs[0],
      backMediaId: docs[1],
    };
    await request(server)
      .post(`/api/shops/${shopId}/kyc`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .send({ ...input, applicantId: stranger.id })
      .expect(400);
    await request(server)
      .post(`/api/shops/${shopId}/kyc`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .send(input)
      .expect(400);
    await db.getRepository(PickupLocation).update(
      { shopId },
      {
        ghnSyncStatus: 'CONNECTED',
        ghnShopId: 43210,
      },
    );
    const submitted = await request(server)
      .post(`/api/shops/${shopId}/kyc`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .send(input)
      .expect(200);
    kycId = submitted.body.data.id;
    await request(server)
      .get(`/api/shops/${f.shop.id}/kyc/${kycId}`)
      .set('X-Shop-Id', f.shop.id)
      .auth(token(f.owner), { type: 'bearer' })
      .expect(404);
    expect(
      submitted.body.data.documents.map((doc: { id: string }) => doc.id).sort(),
    ).toEqual([...docs].sort());
    expect(JSON.stringify(submitted.body)).not.toContain('storageKey');
    const mine = await request(server)
      .get('/api/shop-kyc/mine?page=1&limit=10')
      .auth(token(f.buyer), { type: 'bearer' })
      .expect(200);
    expect(
      mine.body.data.data.map((item: { id: string }) => item.id),
    ).toContain(kycId);
    expect(mine.body.data.meta.currentPage).toBe(1);
    const other = await request(server)
      .get('/api/shop-kyc/mine?page=1&limit=10')
      .auth(token(stranger), { type: 'bearer' })
      .expect(200);
    expect(
      other.body.data.data.map((item: { id: string }) => item.id),
    ).not.toContain(kycId);
    const queue = await request(server)
      .get('/api/shop-kyc/admin?page=1&limit=10')
      .auth(token(f.admin), { type: 'bearer' })
      .expect(200);
    expect(
      queue.body.data.data.map((item: { id: string }) => item.id),
    ).toContain(kycId);
    await request(server)
      .patch(`/api/shops/${shopId}`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .send({ name: 'Edited while inactive' })
      .expect(200);
    await request(server)
      .get(`/api/shop-kyc/admin/documents/${docs[0]}/download`)
      .auth(token(f.admin), { type: 'bearer' })
      .expect(200);
  });

  it('rejects once, returns 404 on another decision and accepts replacement photos', async () => {
    const server = app.getHttpServer();
    const decision = () =>
      request(server)
        .post(`/api/shop-kyc/admin/${kycId}/decisions`)
        .auth(token(f.admin), { type: 'bearer' })
        .send({
          outcome: 'REJECTED',
          reason: 'Replace the two fixture photos',
        });
    const rejected = await decision().expect(200);
    expect(rejected.body.data).toMatchObject({
      submittedAt: null,
      reason: 'Replace the two fixture photos',
    });
    await decision().expect(404);

    const newIds = [];
    for (const mimeType of ['image/jpeg', 'image/png']) {
      const ticket = await request(server)
        .post('/api/media/upload-ticket')
        .auth(token(f.buyer), { type: 'bearer' })
        .send({ mimeType, sizeBytes: 1024, visibility: 'private' })
        .expect(201);
      newIds.push(ticket.body.data.id);
    }
    const submitted = await request(server)
      .post(`/api/shops/${shopId}/kyc`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .send({
        identity: { documentNumber: '012345678901' },
        frontMediaId: newIds[0],
        backMediaId: newIds[1],
      })
      .expect(200);
    expect(submitted.body.data).toMatchObject({
      id: kycId,
      reason: null,
      reviewedAt: null,
    });
    expect(
      submitted.body.data.documents.map(({ id }: { id: string }) => id),
    ).toEqual(newIds);
    await request(server)
      .get(`/api/shops/${shopId}/kyc/documents/${docs[0]}/download`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .expect(404);
  });

  it('approves current shop/identity info and keeps PII out of notices', async () => {
    const server = app.getHttpServer();
    const input = {
      outcome: 'APPROVED',
      reason: 'Original document information verified',
    };
    await request(server)
      .post(`/api/shop-kyc/admin/${kycId}/decisions`)
      .auth(token(f.buyer), { type: 'bearer' })
      .send(input)
      .expect(403);
    await db.getRepository(User).update(f.buyer.id, { role: UserRole.ADMIN });
    await request(server)
      .post(`/api/shop-kyc/admin/${kycId}/decisions`)
      .auth(token(f.buyer), { type: 'bearer' })
      .send(input)
      .expect(200);
    const detail = await request(server)
      .get(`/api/shops/${shopId}/kyc/${kycId}`)
      .set('X-Shop-Id', shopId)
      .auth(token(f.buyer), { type: 'bearer' })
      .expect(200);
    expect(detail.body.data.reviewedAt).toBeTruthy();
    expect(JSON.stringify(detail.body)).not.toContain('PRIVATE ADMIN NOTE');
    expect(detail.body.data).not.toHaveProperty('adminNote');
    await request(server).get(`/api/shops/${shopId}`).expect(200);
    const outboxEvents = await db.getRepository(OutboxEvent).findBy({
      eventType: EVENT_TYPES.SHOP_KYC_DECIDED,
      resourceId: kycId,
    });
    expect(
      outboxEvents
        .map((event) => (event.payload as { action: string }).action)
        .sort(),
    ).toEqual(['APPROVED', 'REJECTED', 'SUBMITTED', 'SUBMITTED']);
    const processor = app.get(NotificationEventProcessor);
    for (const event of outboxEvents) {
      await processor.handleEvent({
        eventId: event.id,
        eventType: event.eventType as typeof EVENT_TYPES.SHOP_KYC_DECIDED,
        resourceId: event.resourceId,
        payload: event.payload as never,
      });
    }
    const notifications = await db
      .getRepository(Notification)
      .findBy({ entityId: kycId });
    expect(notifications.length).toBeGreaterThan(0);
    expect(
      JSON.stringify(notifications.map((n) => [n.title, n.body])),
    ).not.toContain('012345678901');
    const doc = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().build(),
    );
    expect(doc.paths).toHaveProperty('/api/shop-kyc/admin/{id}/decisions');
    expect(doc.paths['/api/shops/{shopId}/kyc'].post?.requestBody).toBeTruthy();
    expect(doc.paths).not.toHaveProperty(
      '/api/shops/{shopId}/kyc/{id}/submissions',
    );
    expect(doc.paths).not.toHaveProperty(
      '/api/shops/{shopId}/kyc/{id}/documents',
    );
    expect(doc.paths).toHaveProperty(
      '/api/shop-kyc/admin/documents/{id}/download',
    );
    expect(doc.paths).not.toHaveProperty(
      '/api/shops/{shopId}/identity-renewals',
    );
    expect(doc.paths).not.toHaveProperty(
      '/api/shop-kyc/{id}/renewal-submissions',
    );
  });
});
