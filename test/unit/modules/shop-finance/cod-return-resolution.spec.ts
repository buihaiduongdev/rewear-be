import { randomUUID } from 'node:crypto';

import type { DataSource, EntityManager } from 'typeorm';

import { CodService } from '@/modules/cod/cod.service';
import { Order } from '@/modules/order/entities';
import type { OrderService } from '@/modules/order/order.service';
import type { PaymentPricing } from '@/modules/payment/payment.pricing';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { SHOP_LEDGER_ENTRY_TYPE } from '@/modules/shop-finance/constants/payout.constant';
import { ShopLedgerEntry } from '@/modules/shop-finance/entities/shop-ledger.entity';
import {
  readShopPayoutBalance,
  ShopFinanceService,
} from '@/modules/shop-finance/shop-finance.service';

describe('FEAT-07 COD failure handling without fee subsystem', () => {
  it('records a clean idempotent 2-way shipping debit in ShopLedger for seller-fault COD failure', async () => {
    const saved: ShopLedgerEntry[] = [];
    const manager = {
      findOneBy: jest.fn(
        async (_entity, where: Record<string, unknown>) =>
          saved.find(
            (row) => row.orderId === where.orderId && row.type === where.type,
          ) ?? null,
      ),
      create: jest.fn((_entity, data) => ({ id: randomUUID(), ...data })),
      save: jest.fn(async (_entity, row) => {
        saved.push(row);
        return row;
      }),
    } as unknown as EntityManager;

    const service = new ShopFinanceService({} as DataSource);
    const order = {
      id: randomUUID(),
      shopId: randomUUID(),
      shippingFee: 30000,
    };

    const first = await service.recordCodShippingDebit(
      manager,
      order,
      32000,
      'admin-1',
    );
    const replay = await service.recordCodShippingDebit(
      manager,
      order,
      32000,
      'admin-1',
    );

    expect(first?.id).toBe(replay?.id);
    expect(first).toMatchObject({
      shopId: order.shopId,
      orderId: order.id,
      type: SHOP_LEDGER_ENTRY_TYPE.COD_SHIPPING_DEBIT,
      amount: 64000,
    });
    expect(saved).toHaveLength(1);
    await expect(
      service.recordCodShippingDebit(manager, order, 30000),
    ).rejects.toThrow('reconciliation');
  });

  it('deducts shippingDebit from shop settled totals cleanly', async () => {
    const qb = {
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getRawOne: jest.fn(async () => ({ total: '0' })),
    };
    const manager = {
      sum: jest
        .fn()
        .mockResolvedValueOnce(200000)
        .mockResolvedValueOnce(40000)
        .mockResolvedValueOnce(100000),
      createQueryBuilder: jest.fn(() => qb),
    } as unknown as EntityManager;

    const funds = await readShopPayoutBalance(manager, randomUUID());
    expect(funds.available).toBe(60000);
    expect(funds.paidOut).toBe(100000);
    expect(funds.paidOutDebt).toBe(0);
    expect(funds.shippingDebit).toBe(40000);
  });

  it('passes cancellationNote before release and replays idempotently', async () => {
    const adminId = randomUUID();
    const order: Partial<Order> = {
      id: randomUUID(),
      buyerId: randomUUID(),
      shopId: randomUUID(),
      paymentMethod: 'COD',
      status: 'returns',
      shippingFee: 30000,
    };
    const shipment: Partial<Shipment> = {
      orderId: order.id,
      carrierFee: 32000,
      nextQueryAt: new Date(),
    };
    let returnedInspected = false;
    const manager = {
      findOneOrFail: jest.fn(async (entity) =>
        entity === Order ? order : shipment,
      ),
      find: jest.fn(async () =>
        returnedInspected
          ? [
              {
                action: 'RETURN_INSPECTED',
                reason: 'Wrong size packed',
                createdAt: new Date('2026-11-26T00:00:00Z'),
              },
            ]
          : [],
      ),
      query: jest.fn(async () => [{ now: new Date('2026-11-26T00:00:00Z') }]),
    } as unknown as EntityManager;
    const observedNotes: (string | null | undefined)[] = [];
    const orderService = {
      releaseCodReturnedVerified: jest.fn(
        async (
          _m: EntityManager,
          target: Order,
          _now: Date,
          _sellable: boolean,
          actorId: string | null,
          note: string | null,
        ) => {
          observedNotes.push(note);
          expect(actorId).toBe(adminId);
          target.status = 'cancelled';
          returnedInspected = true;
        },
      ),
    } as unknown as OrderService;
    const shopFinance = {
      recordCodShippingDebit: jest.fn(async () => null),
    } as unknown as ShopFinanceService;
    const service = new CodService(
      {
        transaction: (fn: (m: EntityManager) => unknown) => fn(manager),
      } as unknown as DataSource,
      {} as PaymentPricing,
      { record: jest.fn() } as never,
      {} as never,
      orderService,
      shopFinance,
    );

    const payload = {
      fault: 'SELLER' as const,
      sellable: true,
      reason: 'Wrong size packed',
    };
    await service.resolveReturnedOrder(adminId, order.id!, payload);
    const replay = await service.resolveReturnedOrder(
      adminId,
      order.id!,
      payload,
    );
    expect(replay.status).toBe('cancelled');
    expect(observedNotes).toEqual(['Wrong size packed']);
    expect(orderService.releaseCodReturnedVerified).toHaveBeenCalledTimes(1);
    expect(shopFinance.recordCodShippingDebit).toHaveBeenCalledTimes(1);
  });
});
