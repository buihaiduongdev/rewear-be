import { randomUUID } from 'node:crypto';

import { ServiceUnavailableException } from '@nestjs/common';

import { ShippingService } from '@/infrastructure/shipping';
import { COIN_TRANSACTION_TYPE } from '@/modules/coins/constants/coin.constant';
import { CoinAccount, CoinTransaction } from '@/modules/coins/entities';
import { DisputeReturnService } from '@/modules/dispute/dispute-return.service';
import { DisputeCase } from '@/modules/dispute/entities/dispute-case.entity';
import { DisputeIssue } from '@/modules/dispute/entities/dispute-issue.entity';
import { DisputeRefundCredit } from '@/modules/dispute/entities/dispute-refund-credit.entity';
import { DisputeReturn } from '@/modules/dispute/entities/dispute-return.entity';
import { Order } from '@/modules/order/entities';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { WalletAccount } from '@/modules/wallet/entities';

import { createTestDatabase, type TestDatabase } from '../support/database';
import { disputeReturnFixture } from '../support/dispute-return-fixture';

describe('Dispute return shipment tracking and wallet refund (PostgreSQL)', () => {
  let database: TestDatabase;

  beforeAll(async () => {
    database = await createTestDatabase();
  });

  afterAll(async () => database?.destroy());
  afterEach(() => jest.restoreAllMocks());

  const parcel = {
    parcel: { weightGrams: 500, lengthCm: 30, widthCm: 20, heightCm: 10 },
  };

  it('allows a manual label after GHN confirms cancellation for the pinned booking', async () => {
    const f = await disputeReturnFixture(database.dataSource);
    const create = jest
      .fn()
      .mockRejectedValueOnce(new Error('Connection lost'));
    const query = jest
      .fn()
      .mockRejectedValue(new Error('Lookup unavailable'))
      .mockResolvedValueOnce({
        clientCode: f.returned.id,
        orderCode: 'CANCELED-RETURN',
        shopId: 8301,
        status: 'cancel',
        codAmount: 0,
        paymentType: 1,
      });
    const service = new DisputeReturnService(
      f.db,
      { create, query } as unknown as ShippingService,
      f.refunds,
    );

    await expect(
      service.createLabel(f.admin.id, f.returned.id, parcel),
    ).rejects.toThrow('Connection lost');
    await expect(
      service.createLabel(f.admin.id, f.returned.id, parcel),
    ).rejects.toThrow('GHN return shipment was canceled');
    await expect(
      service.createLabel(f.admin.id, f.returned.id, parcel),
    ).rejects.toThrow('GHN return shipment was canceled');
    await expect(
      service.createLabel(f.admin.id, f.returned.id, {
        waybillCode: 'CANCELED-RETURN',
      }),
    ).rejects.toThrow('GHN return shipment was canceled');
    await expect(
      service.createLabel(f.admin.id, f.returned.id, {
        waybillCode: 'MANUAL-RETURN',
      }),
    ).resolves.toMatchObject({
      labelCode: 'MANUAL-RETURN',
      state: 'AWAITING_HANDOVER',
    });
    expect(create).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledTimes(1);
    expect(query).toHaveBeenCalledWith(f.returned.id, 8301);
  });

  it('recovers a GHN return after losing the initial booking response', async () => {
    const f = await disputeReturnFixture(database.dataSource);
    const create = jest
      .fn()
      .mockRejectedValueOnce(new Error('Connection lost'));
    const query = jest.fn().mockResolvedValue({
      clientCode: f.returned.id,
      orderCode: 'QA-GHN-RETURN',
      shopId: 8301,
      status: 'ready_to_pick',
      codAmount: 0,
      paymentType: 1,
    });
    const service = new DisputeReturnService(
      f.db,
      { create, query } as unknown as ShippingService,
      f.refunds,
    );
    await expect(
      service.createLabel(f.admin.id, f.returned.id, parcel),
    ).rejects.toThrow('Connection lost');
    await expect(
      service.createLabel(f.admin.id, f.returned.id, {
        waybillCode: 'UNRELATED',
      }),
    ).rejects.toThrow('A GHN booking was started');
    process.env.GHN_SANDBOX_SHOP_ID = '8302';
    const issued = await service.createLabel(f.admin.id, f.returned.id, parcel);
    const retried = await service.createLabel(
      f.admin.id,
      f.returned.id,
      parcel,
    );

    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        client_order_code: f.returned.id,
        from_address: 'Buyer street',
        to_address: 'Shop street',
        cod_amount: 0,
      }),
      8301,
    );
    expect(query).toHaveBeenCalledWith(f.returned.id, 8301);
    expect(issued).toMatchObject({
      labelCode: 'QA-GHN-RETURN',
      state: 'AWAITING_HANDOVER',
      labelIssuedBy: f.admin.id,
    });
    expect(retried.handoverBy).toEqual(issued.handoverBy);
  });

  it('retains the booking pin when a retry is rejected after an uncertain create', async () => {
    const f = await disputeReturnFixture(database.dataSource);
    const service = new DisputeReturnService(
      f.db,
      {
        create: jest
          .fn()
          .mockRejectedValue(new Error('GHN_BOOKING_UNAVAILABLE')),
        query: jest.fn().mockRejectedValue(new Error('Lookup unavailable')),
      } as unknown as ShippingService,
      f.refunds,
    );

    await expect(
      service.createLabel(f.admin.id, f.returned.id, parcel),
    ).rejects.toThrow('GHN_BOOKING_UNAVAILABLE');
    await expect(
      service.createLabel(f.admin.id, f.returned.id, parcel),
    ).rejects.toThrow('GHN_BOOKING_UNAVAILABLE');
    await expect(
      service.createLabel(f.admin.id, f.returned.id, {
        waybillCode: 'MANUAL-RETURN',
      }),
    ).rejects.toThrow('A GHN booking was started');
  });

  it('explains why a historical GHN shop is required and retains that shop', async () => {
    const f = await disputeReturnFixture(database.dataSource);
    await f.db.getRepository(PickupLocation).save({
      shopId: f.shop.id,
      ghnShopId: 8302,
      ghnSyncStatus: 'CONNECTED',
      contactName: 'QA shop',
      phone: '0900000001',
      addressLine1: 'QA street',
      provinceId: 1,
      provinceName: 'Province',
      districtId: 2,
      districtName: 'District',
      wardCode: '0304',
      wardName: 'Ward',
    });
    const create = jest
      .fn()
      .mockRejectedValue(
        new ServiceUnavailableException('GHN_BOOKING_UNAVAILABLE'),
      );
    const service = new DisputeReturnService(
      f.db,
      { create } as unknown as ShippingService,
      f.refunds,
    );

    await expect(
      service.createLabel(f.admin.id, f.returned.id, parcel),
    ).rejects.toThrow('This return is linked to original GHN shop 8301');
    expect(create).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledWith(expect.any(Object), 8301);
    await expect(
      f.db.getRepository(DisputeReturn).findOneByOrFail({ id: f.returned.id }),
    ).resolves.toMatchObject({
      ghnBookingShopId: 8301,
      labelCode: null,
      state: 'WAITING_LABEL',
    });
  });

  it('serializes concurrent auto and manual label requests per return', async () => {
    const f = await disputeReturnFixture(database.dataSource);
    let startRequest!: () => void;
    const started = new Promise<void>((resolve) => {
      startRequest = resolve;
    });
    let finishRequest!: () => void;
    const carrier = new Promise<{ orderCode: string }>((resolve) => {
      finishRequest = () => resolve({ orderCode: 'GHN-RETURN' });
    });
    const create = jest.fn(() => {
      startRequest();
      return carrier;
    });
    const service = new DisputeReturnService(
      f.db,
      { create } as unknown as ShippingService,
      f.refunds,
    );

    const auto = service.createLabel(f.admin.id, f.returned.id, parcel);
    await started;
    try {
      await expect(
        service.createLabel(f.admin.id, f.returned.id, {
          waybillCode: 'MANUAL-RETURN',
        }),
      ).rejects.toThrow('A return label request is already in progress');
      await expect(
        service.createLabel(f.admin.id, f.returned.id.toUpperCase(), parcel),
      ).rejects.toThrow('A return label request is already in progress');
    } finally {
      finishRequest();
      await auto;
    }
    expect(create).toHaveBeenCalledTimes(1);
    await expect(
      service.createLabel(f.admin.id, f.returned.id, parcel),
    ).resolves.toMatchObject({
      labelCode: 'GHN-RETURN',
      state: 'AWAITING_HANDOVER',
    });
  });

  it.each([0, 5000])(
    'refunds cash and %i spent coins once after seller confirms receipt',
    async (coinDiscount) => {
      const f = await disputeReturnFixture(database.dataSource);
      if (coinDiscount) {
        await f.db.getRepository(Order).update(f.order.id, {
          coinDiscount,
          total: f.order.total - coinDiscount,
          items: f.order.items.map((item) => ({ ...item, coinDiscount })),
        });
        await f.db
          .getRepository(Shipment)
          .update(f.shipment.id, { codAmount: f.order.total - coinDiscount });
        await f.db.getRepository(CoinTransaction).save({
          type: COIN_TRANSACTION_TYPE.DEBIT,
          orderId: f.order.id,
          buyerId: f.buyer.id,
          amount: coinDiscount,
        });
      }
      expect(f.returned.state).toBe('WAITING_LABEL');
      expect(await f.refunds.execute(f.decision.id)).toBeNull();

      const labeled = await f.returns.createLabel(f.admin.id, f.returned.id, {
        waybillCode: `GHN-RET-${randomUUID().slice(0, 8)}`,
      });
      expect(labeled.state).toBe('AWAITING_HANDOVER');
      expect(labeled.handoverBy).toBeInstanceOf(Date);
      expect(await f.refunds.execute(f.decision.id)).toBeNull();

      const inTransit = await f.returns.recordHandover(
        f.buyer.id,
        f.returned.id,
      );
      expect(inTransit.state).toBe('IN_TRANSIT');
      expect(await f.refunds.execute(f.decision.id)).toBeNull();

      await expect(
        f.returns.confirmReceipt(f.buyer.id, f.returned.id),
      ).rejects.toThrow('Shop order management access required');

      const ready = await f.returns.confirmReceipt(f.owner.id, f.returned.id);
      expect(ready.state).toBe('READY');
      await f.refunds.execute(f.decision.id);

      expect(
        await f.db
          .getRepository(DisputeRefundCredit)
          .countBy({ orderId: f.order.id }),
      ).toBe(1);
      expect(
        await f.db
          .getRepository(WalletAccount)
          .findOneByOrFail({ userId: f.buyer.id }),
      ).toMatchObject({ balance: f.order.subtotal - coinDiscount });
      const coinAccount = await f.db.getRepository(CoinAccount).findOneBy({
        userId: f.buyer.id,
      });
      expect(coinAccount?.balance ?? 0).toBe(coinDiscount);
      expect(
        (
          await f.db
            .getRepository(DisputeCase)
            .findOneByOrFail({ id: f.row.id })
        ).state,
      ).toBe('CLOSED');
    },
  );

  it('expires overdue unshipped returns without crediting buyer wallet', async () => {
    const f = await disputeReturnFixture(database.dataSource);
    await f.returns.createLabel(f.admin.id, f.returned.id, {
      waybillCode: `GHN-EXP-${randomUUID().slice(0, 8)}`,
    });
    await f.db
      .getRepository(DisputeReturn)
      .update(f.returned.id, { handoverBy: new Date(Date.now() - 1000) });

    expect(await f.refunds.execute(f.decision.id)).toBeNull();
    expect(
      (
        await f.db
          .getRepository(DisputeReturn)
          .findOneByOrFail({ id: f.returned.id })
      ).state,
    ).toBe('EXPIRED');
    expect(
      (
        await f.db
          .getRepository(DisputeIssue)
          .findOneByOrFail({ id: f.issue.id })
      ).status,
    ).toBe('RESOLVED_NO_REFUND');
    expect(
      await f.db
        .getRepository(DisputeRefundCredit)
        .countBy({ orderId: f.order.id }),
    ).toBe(0);
  });
});
