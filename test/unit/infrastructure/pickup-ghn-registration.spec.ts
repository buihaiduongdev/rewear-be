import { DataSource } from 'typeorm';

import { GhnShopClient } from '@/infrastructure/shipping/clients/ghn-shop.client';
import { AdministrativeDivisionService } from '@/modules/administrative-division/administrative-division.service';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { PickupLocationService } from '@/modules/shipment/pickup-location.service';
import { Shop } from '@/modules/shop/entities';

function setup() {
  const location = {
    shopId: 'seller-1',
    ghnSyncStatus: 'NOT_CONNECTED',
    ghnShopId: null,
    phone: '0912345678',
    addressLine1: 'Test pickup address',
    districtId: 123,
    wardCode: '12345',
  } as PickupLocation;
  const manager = {
    findOne: jest.fn().mockResolvedValue({ id: 'seller-1' }),
    findOneOrFail: jest.fn(async (target) =>
      target === Shop ? { id: 'seller-1', name: 'Seller A' } : location,
    ),
    save: jest.fn(async (...args) => args.at(-1)),
  };
  const db = {
    transaction: jest.fn(async (fn) => fn(manager)),
    getRepository: jest.fn(() => ({
      findOneBy: jest.fn().mockResolvedValue(location),
    })),
  };
  const context = { token: 'unit-token', shopId: 321 };
  const ghn = {
    prepareRegistration: jest.fn().mockResolvedValue(context),
    create: jest.fn().mockResolvedValue({ status: 'CREATED', shopId: 456 }),
    findMatchingShop: jest.fn().mockResolvedValue(null),
  };
  const service = new PickupLocationService(
    db as unknown as DataSource,
    {} as AdministrativeDivisionService,
    ghn as unknown as GhnShopClient,
  );
  return { service, db, manager, ghn, location, context };
}

it('checks GHN configuration and registration access before changing pickup state', async () => {
  const { service, db, ghn, location } = setup();
  ghn.prepareRegistration.mockRejectedValue(
    new Error('GHN_NO_ACTIVE_REGISTRATION_SHOP'),
  );
  await expect(service.connectGhn('seller-1')).rejects.toThrow(
    'GHN registration unavailable',
  );
  expect(db.transaction).not.toHaveBeenCalled();
  expect(ghn.create).not.toHaveBeenCalled();
  expect(location.ghnSyncStatus).toBe('NOT_CONNECTED');
});

describe('reviewed recovery of an uncertain registration', () => {
  function uncertain() {
    const state = setup();
    state.location.ghnSyncStatus = 'UNKNOWN';
    state.location.ghnSyncStartedAt = new Date('2026-11-28T01:00:00Z');
    state.location.ghnSyncAttempt = {
      name: 'Seller A',
      phone: state.location.phone,
      address: state.location.addressLine1,
      districtId: 123,
      wardCode: '12345',
    };
    return state;
  }

  it('allows a reviewed retry only after a complete provider lookup finds no existing warehouse', async () => {
    const { service, location, ghn } = uncertain();
    const originalAttempt = { ...location.ghnSyncAttempt };
    await service.allowGhnRetry(
      'seller-1',
      'admin-1',
      'Reviewed full GHN account list',
    );
    expect(location.ghnSyncStatus).toBe('NOT_CONNECTED');
    expect(location.ghnReviewedById).toBe('admin-1');
    expect(location.ghnReviewReason).toBe('Reviewed full GHN account list');
    expect(location.ghnSyncAttempt).toEqual(originalAttempt);
    expect(ghn.create).not.toHaveBeenCalled();
  });

  it('keeps UNKNOWN if an existing warehouse is found or verification fails', async () => {
    const { service, location, ghn, manager } = uncertain();
    ghn.findMatchingShop.mockResolvedValue({ _id: 456 });
    await expect(
      service.allowGhnRetry('seller-1', 'admin-1', 'Review'),
    ).rejects.toThrow('existing GHN shop');
    ghn.findMatchingShop.mockRejectedValue(
      new Error('GHN_SHOP_LIST_INCOMPLETE'),
    );
    await expect(
      service.allowGhnRetry('seller-1', 'admin-1', 'Review'),
    ).rejects.toThrow('could not be verified');
    expect(location.ghnSyncStatus).toBe('UNKNOWN');
    expect(manager.save).not.toHaveBeenCalled();
  });

  it('does not recover an attempt that changed during the provider lookup', async () => {
    const { service, location, ghn, manager } = uncertain();
    ghn.findMatchingShop.mockImplementation(async () => {
      location.ghnSyncStartedAt = new Date('2026-11-29T01:00:00Z');
      return null;
    });
    await expect(
      service.allowGhnRetry('seller-1', 'admin-1', 'Review'),
    ).rejects.toThrow('changed during review');
    expect(location.ghnSyncStatus).toBe('UNKNOWN');
    expect(manager.save).not.toHaveBeenCalled();
  });
});

it('registers the seller pickup and stores its returned ID rather than the bootstrap ID', async () => {
  const { service, ghn, context, location } = setup();
  await service.connectGhn('seller-1');
  expect(ghn.create).toHaveBeenCalledWith(
    {
      name: 'Seller A',
      phone: location.phone,
      address: location.addressLine1,
      districtId: 123,
      wardCode: '12345',
    },
    context,
  );
  expect(location.ghnShopId).toBe(456);
  expect(location.ghnSyncStatus).toBe('CONNECTED');
});

it('preserves UNKNOWN and does not issue another registration on retry', async () => {
  const { service, ghn, location } = setup();
  ghn.create.mockResolvedValue({ status: 'UNKNOWN' });
  await service.connectGhn('seller-1');
  expect(location.ghnSyncStatus).toBe('UNKNOWN');
  await expect(service.connectGhn('seller-1')).rejects.toThrow(
    'GHN connection already exists or requires review',
  );
  expect(ghn.create).toHaveBeenCalledTimes(1);
});
