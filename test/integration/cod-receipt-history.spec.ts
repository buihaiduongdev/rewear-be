import { randomUUID } from 'node:crypto';

import type { INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';

import request from 'supertest';
import { DataSource } from 'typeorm';

import { AllExceptionsFilter } from '@/common/filters/all-exception.filter';
import { TransformInterceptor } from '@/common/interceptors/transform.interceptor';
import { createRequestValidationPipe } from '@/common/validation';
import { ShopFactory } from '@/database/factories/shop.factory';
import { UserFactory } from '@/database/factories/user.factory';
import { StorageService } from '@/infrastructure/storage';
import { JwtAuthGuard } from '@/modules/auth/guards';
import { JwtStrategy } from '@/modules/auth/strategies/jwt.strategy';
import { AuthorizationService } from '@/modules/authorization/authorization.service';
import { PermissionGuard } from '@/modules/authorization/guards/permission.guard';
import { CodReceiptService } from '@/modules/cod/cod-receipt.service';
import { CodController } from '@/modules/cod/cod.controller';
import { CodService } from '@/modules/cod/cod.service';
import { CodReceipt } from '@/modules/cod/entities/cod-receipt.entity';
import { ConfigService } from '@/modules/config';
import { Media } from '@/modules/media/entities';
import { MediaService } from '@/modules/media/media.service';
import { Order } from '@/modules/order/entities';
import { OrderService } from '@/modules/order/order.service';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { Shop } from '@/modules/shop/entities';
import { User } from '@/modules/user/entities';
import { UserRole, UserStatus } from '@/modules/user/enums';
import { UserService } from '@/modules/user/user.service';

import { createTestDatabase, type TestDatabase } from '../support/database';
import { createPrivateMedia } from '../support/private-media';
import { createShopWithLogo } from '../support/shop-fixture';

describe('COD receipt history HTTP (PostgreSQL)', () => {
  let database: TestDatabase;
  let app: INestApplication;
  let db: DataSource;
  let admin: User;
  let buyer: User;
  let shop: Shop;
  const secret = 'receipt-history-test-jwt-secret';
  const jwt = new JwtService({ secret });
  const token = (user: User) => jwt.sign({ sub: user.id });

  beforeAll(async () => {
    database = await createTestDatabase();
    db = database.dataSource;
    const module = await Test.createTestingModule({
      controllers: [CodController],
      providers: [
        CodReceiptService,
        JwtStrategy,
        { provide: DataSource, useValue: db },
        {
          provide: StorageService,
          useValue: {
            createDownloadUrl: async () => ({
              url: 'https://example.test/private-image',
            }),
          },
        },
        {
          provide: MediaService,
          useFactory: (storage: StorageService) =>
            new MediaService(db.getRepository(Media), storage),
          inject: [StorageService],
        },
        {
          provide: ConfigService,
          useValue: { auth: { accessSecret: secret } },
        },
        {
          provide: UserService,
          useValue: {
            findById: (id: string) => db.getRepository(User).findOneBy({ id }),
          },
        },
        { provide: AuthorizationService, useValue: {} },
        { provide: CodService, useValue: {} },
        { provide: OrderService, useValue: {} },
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: PermissionGuard },
      ],
    }).compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.useLogger(false);
    app.useGlobalPipes(createRequestValidationPipe());
    app.useGlobalInterceptors(new TransformInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    [admin, buyer] = await db.getRepository(User).save(
      [UserRole.ADMIN, UserRole.USER].map((role) =>
        new UserFactory().build({
          role,
          status: UserStatus.ACTIVE,
          password: 'unused',
        }),
      ),
    );
    shop = await createShopWithLogo(db, new ShopFactory().build());
  });

  afterAll(async () => {
    await app?.close();
    await database?.destroy();
  });

  it('keeps a paginated admin-only receipt history after an order is fully reconciled', async () => {
    const server = app.getHttpServer();
    const path = '/api/admin/orders/cod/receipts/history';
    await request(server).get(path).expect(401);
    await request(server)
      .get(path)
      .auth(token(buyer), { type: 'bearer' })
      .expect(403);
    await request(server)
      .get(path)
      .query({ offset: -1 })
      .auth(token(admin), { type: 'bearer' })
      .expect(400);

    const order = await db.getRepository(Order).save({
      checkoutOrderId: randomUUID(),
      buyerId: buyer.id,
      shopId: shop.id,
      shopName: shop.name,
      paymentMethod: 'COD',
      status: 'completed',
      subtotal: 50_000,
      shippingFee: 5_000,
      total: 55_000,
      sellerConfirmBy: new Date(),
      deliveryObservedAt: new Date(),
      deliveryVerifiedAt: new Date(),
      address: {} as Order['address'],
      items: [],
    });
    await db.getRepository(Shipment).save({
      orderId: order.id,
      state: 'BOOKED',
      orderCode: randomUUID(),
      payload: {},
      input: {} as Shipment['input'],
      quotedParcel: {} as Shipment['quotedParcel'],
      codAmount: order.total,
      carrierFee: 5_000,
      providerStatus: 'delivered',
    });
    const formerRecorder = randomUUID();
    await db.getRepository(CodReceipt).insert(
      Array.from({ length: 100 }, (_, index) => ({
        orderId: order.id,
        actorId: formerRecorder,
        cashAmount: 100,
        feeDeducted: 0,
        bankReference: `BANK-PARTIAL-${index}`,
        evidence: 'Partial remittance evidence',
        createdAt: new Date(Date.UTC(2024, 0, 1, 0, index)),
      })),
    );
    const pendingPath = '/api/admin/orders/cod/receipts';
    const pending = await request(server)
      .get(pendingPath)
      .auth(token(admin), { type: 'bearer' })
      .expect(200);
    expect(pending.body.data.items).toEqual([
      expect.objectContaining({ orderId: order.id, cashReceived: 10_000 }),
    ]);

    const receipt = {
      cashAmount: 40_000,
      feeDeducted: 5_000,
      bankReference: 'BANK-FINAL',
      evidence: 'Bank statement and carrier deduction',
    };
    const media = await createPrivateMedia(db, admin.id);
    await db.getRepository(Media).update(media.id, { isAttached: false });
    const payload = { ...receipt, evidenceMediaId: media.id };
    await request(server)
      .post(`/api/admin/orders/${order.id}/cod/receipts`)
      .auth(token(admin), { type: 'bearer' })
      .send(payload)
      .expect(200);
    await request(server)
      .post(`/api/admin/orders/${order.id}/cod/receipts`)
      .auth(token(admin), { type: 'bearer' })
      .send(payload)
      .expect(200);
    const reconciled = await request(server)
      .get(pendingPath)
      .auth(token(admin), { type: 'bearer' })
      .expect(200);
    expect(reconciled.body.data.items).toEqual([]);

    const first = await request(server)
      .get(path)
      .auth(token(admin), { type: 'bearer' })
      .expect(200);
    const { items, nextOffset } = first.body.data;
    expect(items).toHaveLength(100);
    expect(nextOffset).toBe(100);
    expect(items[0]).toEqual({
      ...receipt,
      id: expect.any(String),
      orderId: order.id,
      orderCode: order.orderCode,
      recordedAt: expect.stringMatching(/T.*Z$/),
      actorId: admin.id,
      actorName: admin.fullName,
      hasEvidenceImage: true,
    });
    const evidencePath = `/api/admin/orders/cod/receipts/${items[0].id}/evidence`;
    await request(server)
      .get(evidencePath)
      .auth(token(buyer), { type: 'bearer' })
      .expect(403);
    const evidence = await request(server)
      .get(evidencePath)
      .auth(token(admin), { type: 'bearer' })
      .expect(200);
    expect(evidence.body.data).toEqual({
      url: 'https://example.test/private-image',
    });
    expect(items[1].bankReference).toBe('BANK-PARTIAL-99');
    const last = await request(server)
      .get(path)
      .query({ offset: nextOffset })
      .auth(token(admin), { type: 'bearer' })
      .expect(200);
    expect(last.body.data).toEqual({
      items: [
        expect.objectContaining({
          bankReference: 'BANK-PARTIAL-0',
          recordedAt: '2024-01-01T00:00:00.000Z',
          actorId: formerRecorder,
          actorName: null,
        }),
      ],
      nextOffset: null,
    });
  });
});
