import {
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';

import { DataSource, EntityManager } from 'typeorm';

import { GhnShopClient } from '@/infrastructure/shipping/clients/ghn-shop.client';
import { AdministrativeDivisionService } from '@/modules/administrative-division/administrative-division.service';
import { Shop } from '@/modules/shop/entities';

import { PickupLocation } from './entities/pickup-location.entity';
import type {
  ConnectGhnShopInput,
  SavePickupLocationInput,
} from './schemas/pickup-location.schema';

@Injectable()
export class PickupLocationService {
  constructor(
    private readonly db: DataSource,
    private readonly administrativeDivisionService: AdministrativeDivisionService,
    private readonly ghn: GhnShopClient,
  ) {}

  private lockShop(manager: EntityManager, shopId: string) {
    return manager.findOne(Shop, {
      where: { id: shopId },
      lock: { mode: 'pessimistic_write' },
    });
  }

  async read(shopId: string) {
    const location = await this.db
      .getRepository(PickupLocation)
      .findOneBy({ shopId });
    return { location };
  }

  async readGhnShop(shopId: string) {
    const location = await this.db
      .getRepository(PickupLocation)
      .findOneBy({ shopId });
    if (!location?.ghnShopId)
      throw new NotFoundException('No GHN shop is linked');
    let remote: Awaited<ReturnType<GhnShopClient['findOwnedShop']>>;
    try {
      remote = await this.ghn.findOwnedShop(location.ghnShopId);
    } catch {
      throw new ServiceUnavailableException(
        'GHN shop information is unavailable',
      );
    }
    if (!remote)
      throw new NotFoundException('Linked shop was not found in GHN');
    return {
      shopId: remote._id,
      name: remote.name,
      phone: remote.phone,
      address: remote.address,
      districtId: remote.district_id,
      wardCode: remote.ward_code,
      active: remote.status === 1,
    };
  }

  async save(userId: string, input: SavePickupLocationInput, shopId: string) {
    const address = await this.administrativeDivisionService.resolveAddress(
      input.provinceId,
      input.districtId,
      input.wardCode,
    );
    return this.db.transaction(async (manager) => {
      await this.lockShop(manager, shopId);
      const existing = await manager.findOne(PickupLocation, {
        where: { shopId },
        lock: { mode: 'pessimistic_write' },
      });
      if (existing?.ghnSyncStatus === 'CREATING')
        throw new ConflictException('GHN connection is in progress');
      const changed =
        existing &&
        [
          'contactName',
          'phone',
          'addressLine1',
          'provinceId',
          'districtId',
          'wardCode',
        ].some(
          (key) =>
            existing[key as keyof SavePickupLocationInput] !==
            input[key as keyof SavePickupLocationInput],
        );
      if (changed && existing?.ghnSyncStatus === 'CONNECTED')
        existing.ghnSyncStatus = 'STALE';
      const location =
        existing ??
        manager.create(PickupLocation, {
          shopId,
        });
      manager.merge<PickupLocation>(PickupLocation, location, input, address, {
        countryCode: 'VN',
      });
      return { location: await manager.save(PickupLocation, location) };
    });
  }

  async ghnProvinces() {
    return this.administrativeDivisionService.findAllProvinces();
  }
  async ghnDistricts(provinceId: number) {
    return this.administrativeDivisionService.findDistrictsByProvinceId(
      provinceId,
    );
  }
  async ghnWards(districtId: number) {
    return this.administrativeDivisionService.findWardsByDistrictId(districtId);
  }

  async disconnectGhn(shopId: string) {
    return this.db.transaction(async (manager) => {
      await this.lockShop(manager, shopId);
      const location = await manager.findOne(PickupLocation, {
        where: { shopId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!location) throw new NotFoundException('Pickup address not found');
      if (location.ghnSyncStatus === 'CREATING')
        throw new ConflictException(
          'Resolve the GHN connection before disconnecting',
        );
      location.ghnShopId = null;
      location.ghnSyncStatus = 'NOT_CONNECTED';
      return { location: await manager.save(PickupLocation, location) };
    });
  }

  async connectGhn(shopId: string, input?: ConnectGhnShopInput) {
    const manager = this.db.manager;
    const shop = await manager.findOneByOrFail(Shop, { id: shopId });
    const location = await manager.findOneByOrFail(PickupLocation, { shopId });
    if (location.ghnSyncStatus === 'CONNECTED')
      throw new ConflictException('GHN connection already exists');
    const pickup = {
      name: shop.name,
      phone: location.phone,
      address: location.addressLine1,
      districtId: input?.districtId ?? location.districtId,
      wardCode: input?.wardCode ?? location.wardCode,
    };
    let existing: Awaited<ReturnType<GhnShopClient['findMatchingShop']>>;
    let registration: Awaited<ReturnType<GhnShopClient['prepareRegistration']>>;
    try {
      registration = await this.ghn.prepareRegistration();
      existing = await this.ghn.findMatchingShop(pickup);
    } catch {
      throw new ServiceUnavailableException('GHN shop list is unavailable');
    }
    if (existing)
      throw new ConflictException('A matching GHN shop already exists');
    const result = await this.ghn.create(pickup, registration);
    if (result.status !== 'CREATED')
      throw new ServiceUnavailableException('GHN connection result is unknown');
    location.ghnShopId = result.shopId;
    location.ghnSyncStatus = 'CONNECTED';
    return { location: await manager.save(PickupLocation, location) };
  }
}
