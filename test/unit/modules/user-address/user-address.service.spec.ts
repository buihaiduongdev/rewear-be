import { NotFoundException } from '@nestjs/common';

import { EntityNotFoundError } from 'typeorm';
import type { EntityManager, Repository } from 'typeorm';

import type { GhnShopClient } from '@/infrastructure/shipping/clients/ghn-shop.client';
import { AdministrativeDivisionService } from '@/modules/administrative-division/administrative-division.service';
import { UserAddress } from '@/modules/user-address/entities';
import { UserAddressService } from '@/modules/user-address/user-address.service';
import type { User } from '@/modules/user/entities';

describe('UserAddressService', () => {
  const userId = '459b0d3d-33f6-45fa-a1e2-5803f0bd4a72';
  const address: UserAddress = {
    id: '03dc31f1-ebac-4690-94f0-e91345e36ad8',
    userId,
    user: {} as User,
    recipientName: 'Nguyễn Văn A',
    phone: '0912345678',
    addressLine: '12 Nguyễn Huệ',
    provinceId: 202,
    provinceName: 'Hồ Chí Minh',
    districtId: 1442,
    districtName: 'Quận 1',
    wardCode: '20101',
    wardName: 'Phường Bến Nghé',
    isDefault: false,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };
  const repository: jest.Mocked<
    Pick<
      Repository<UserAddress>,
      | 'find'
      | 'findOneBy'
      | 'findOneByOrFail'
      | 'create'
      | 'save'
      | 'delete'
      | 'merge'
    >
  > = {
    find: jest.fn(),
    findOneBy: jest.fn(),
    findOneByOrFail: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
    merge: jest.fn(),
  };
  const manager: jest.Mocked<Pick<EntityManager, 'update' | 'save'>> = {
    update: jest.fn(),
    save: jest.fn(),
  };
  const transaction = jest.fn(
    async (action: (entityManager: EntityManager) => Promise<UserAddress>) =>
      action(manager as unknown as EntityManager),
  );
  const mockGhn: jest.Mocked<
    Pick<GhnShopClient, 'provinces' | 'districts' | 'wards'>
  > = {
    provinces: jest.fn().mockResolvedValue([
      { id: 201, name: 'Hà Nội' },
      { id: 202, name: 'Hồ Chí Minh' },
    ]),
    districts: jest.fn().mockImplementation(async (provinceId: number) => {
      if (provinceId === 201) return [{ id: 1489, name: 'Quận Hoàn Kiếm' }];
      if (provinceId === 202) return [{ id: 1442, name: 'Quận 1' }];
      return [];
    }),
    wards: jest.fn().mockImplementation(async (districtId: number) => {
      if (districtId === 1489)
        return [{ id: '1A0206', name: 'Phường Hàng Bài' }];
      if (districtId === 1442)
        return [{ id: '20101', name: 'Phường Bến Nghé' }];
      return [];
    }),
  };
  const service = new UserAddressService(
    {
      ...repository,
      manager: { transaction },
    } as unknown as Repository<UserAddress>,
    new AdministrativeDivisionService(mockGhn as unknown as GhnShopClient),
  );

  beforeEach(() => {
    jest.clearAllMocks();
    repository.merge.mockImplementation((entity, ...sources) => {
      for (const source of sources) {
        Object.assign(
          entity,
          Object.fromEntries(
            Object.entries(source).filter(([, value]) => value !== undefined),
          ),
        );
      }
      return entity;
    });
  });

  it('lists only the current user addresses with the default first', async () => {
    repository.find.mockResolvedValueOnce([address]);

    await expect(service.findAll(userId)).resolves.toEqual([address]);
    expect(repository.find).toHaveBeenCalledWith({
      where: { userId },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  });

  it('does not return an address outside the current user scope', async () => {
    repository.findOneByOrFail.mockRejectedValueOnce(
      new EntityNotFoundError(UserAddress, { id: address.id, userId }),
    );

    await expect(service.findOne(userId, address.id)).rejects.toBeInstanceOf(
      EntityNotFoundError,
    );
    expect(repository.findOneByOrFail).toHaveBeenCalledWith({
      id: address.id,
      userId,
    });
  });

  it('creates a regular address without a transaction', async () => {
    const created = { ...address };
    repository.create.mockReturnValueOnce(created);
    repository.save.mockResolvedValueOnce(created);

    await expect(
      service.create(userId, {
        recipientName: address.recipientName,
        phone: address.phone,
        addressLine: address.addressLine,
        provinceId: address.provinceId,
        districtId: address.districtId,
        wardCode: address.wardCode,
      }),
    ).resolves.toBe(created);
    expect(repository.create).toHaveBeenCalledWith({
      recipientName: address.recipientName,
      phone: address.phone,
      addressLine: address.addressLine,
      provinceId: address.provinceId,
      provinceName: address.provinceName,
      districtId: address.districtId,
      districtName: address.districtName,
      wardCode: address.wardCode,
      wardName: address.wardName,
      userId,
      isDefault: false,
    });
    expect(transaction).not.toHaveBeenCalled();
  });

  it('unsets the previous default in the same transaction', async () => {
    const created = { ...address, isDefault: true };
    repository.create.mockReturnValueOnce(created);
    manager.update.mockResolvedValueOnce({ generatedMaps: [], raw: [] });
    manager.save.mockResolvedValueOnce(created);

    await expect(
      service.create(userId, {
        recipientName: address.recipientName,
        phone: address.phone,
        addressLine: address.addressLine,
        provinceId: address.provinceId,
        districtId: address.districtId,
        wardCode: address.wardCode,
        isDefault: true,
      }),
    ).resolves.toBe(created);
    expect(manager.update).toHaveBeenCalledWith(
      UserAddress,
      { userId, isDefault: true },
      { isDefault: false },
    );
    expect(manager.save).toHaveBeenCalledWith(UserAddress, created);
  });

  it('updates only an address owned by the current user', async () => {
    const existing = { ...address };
    repository.findOneByOrFail.mockResolvedValueOnce(existing);
    repository.save.mockResolvedValueOnce({
      ...existing,
      recipientName: 'Trần Văn B',
    });

    await expect(
      service.update(userId, address.id, { recipientName: 'Trần Văn B' }),
    ).resolves.toMatchObject({ recipientName: 'Trần Văn B' });
    expect(repository.findOneByOrFail).toHaveBeenCalledWith({
      id: address.id,
      userId,
    });
    expect(repository.save).toHaveBeenCalledWith({
      ...existing,
      recipientName: 'Trần Văn B',
    });
  });

  it('refreshes canonical names when an administrative code changes', async () => {
    const existing = { ...address };
    repository.findOneByOrFail.mockResolvedValueOnce(existing);
    repository.save.mockResolvedValueOnce(existing);

    await expect(
      service.update(userId, address.id, {
        provinceId: 201,
        districtId: 1489,
        wardCode: '1A0206',
      }),
    ).resolves.toMatchObject({
      provinceId: 201,
      provinceName: 'Hà Nội',
      districtId: 1489,
      districtName: 'Quận Hoàn Kiếm',
      wardCode: '1A0206',
      wardName: 'Phường Hàng Bài',
    });
  });

  it('deletes only an address owned by the current user', async () => {
    repository.delete.mockResolvedValueOnce({ affected: 1, raw: [] });

    await expect(service.remove(userId, address.id)).resolves.toBeUndefined();
    expect(repository.delete).toHaveBeenCalledWith({ id: address.id, userId });
  });

  it('returns not found when deleting an absent or unowned address', async () => {
    repository.delete.mockResolvedValueOnce({ affected: 0, raw: [] });

    await expect(service.remove(userId, address.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
