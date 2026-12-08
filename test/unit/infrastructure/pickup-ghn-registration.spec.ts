import { DataSource } from 'typeorm';

import { ShippingService } from '@/infrastructure/shipping';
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
    findOneByOrFail: jest.fn(async (target) =>
      target === Shop ? { id: 'seller-1', name: 'Seller A' } : location,
    ),
    save: jest.fn(async (_target, row) => row),
  };
  const db = { manager };
  const context = { token: 'unit-token', shopId: 321 };
  const ghn = {
    prepareRegistration: jest.fn().mockResolvedValue(context),
    createShop: jest.fn().mockResolvedValue({ status: 'CREATED', shopId: 456 }),
    findMatchingShop: jest.fn().mockResolvedValue(null),
  };
  const service = new PickupLocationService(
    db as unknown as DataSource,
    {} as AdministrativeDivisionService,
    ghn as unknown as ShippingService,
  );
  return { service, manager, ghn, location, context };
}

it('checks for a matching shop before registering and saves the returned ID', async () => {
  const { service, ghn, context, location } = setup();
  await service.connectGhn('seller-1');
  const input = {
    name: 'Seller A',
    phone: location.phone,
    address: location.addressLine1,
    districtId: 123,
    wardCode: '12345',
  };
  expect(ghn.findMatchingShop).toHaveBeenCalledWith(input);
  expect(ghn.createShop).toHaveBeenCalledWith(input, context);
  expect(location.ghnShopId).toBe(456);
  expect(location.ghnSyncStatus).toBe('CONNECTED');
});

it('does not create a matching GHN shop', async () => {
  const { service, ghn } = setup();
  ghn.findMatchingShop.mockResolvedValue({ _id: 456 });
  await expect(service.connectGhn('seller-1')).rejects.toThrow(
    'A matching GHN shop already exists',
  );
  expect(ghn.createShop).not.toHaveBeenCalled();
});

it('does not create a shop when GHN listing cannot be checked', async () => {
  const { service, ghn } = setup();
  ghn.findMatchingShop.mockRejectedValue(new Error('GHN unavailable'));
  await expect(service.connectGhn('seller-1')).rejects.toThrow(
    'GHN shop list is unavailable',
  );
  expect(ghn.createShop).not.toHaveBeenCalled();
});

it('reports an unknown result and checks GHN again before retrying', async () => {
  const { service, ghn, location } = setup();
  ghn.createShop.mockResolvedValueOnce({ status: 'UNKNOWN' });
  await expect(service.connectGhn('seller-1')).rejects.toThrow(
    'GHN connection result is unknown',
  );
  expect(location.ghnShopId).toBeNull();
  ghn.findMatchingShop.mockResolvedValueOnce({ _id: 456 });
  await expect(service.connectGhn('seller-1')).rejects.toThrow(
    'A matching GHN shop already exists',
  );
  expect(ghn.createShop).toHaveBeenCalledTimes(1);
});
