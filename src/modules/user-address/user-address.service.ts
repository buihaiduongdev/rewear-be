import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { EntityNotFoundError, Repository } from 'typeorm';

import { AdministrativeDivisionService } from '@/modules/administrative-division/administrative-division.service';

import { UserAddress } from './entities';
import type {
  CreateUserAddressInput,
  UpdateUserAddressInput,
} from './schemas/user-address.schema';

@Injectable()
export class UserAddressService {
  constructor(
    @InjectRepository(UserAddress)
    private readonly userAddressRepository: Repository<UserAddress>,
    private readonly administrativeDivisionService: AdministrativeDivisionService,
  ) {}

  findAll(userId: string): Promise<UserAddress[]> {
    return this.userAddressRepository.find({
      where: { userId },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  }

  findOne(userId: string, id: string): Promise<UserAddress> {
    return this.userAddressRepository.findOneByOrFail({ id, userId });
  }

  async create(
    userId: string,
    input: CreateUserAddressInput,
  ): Promise<UserAddress> {
    const address = this.userAddressRepository.create({
      ...input,
      ...(await this.administrativeDivisionService.resolveAddress(
        input.provinceId,
        input.districtId,
        input.wardCode,
      )),
      userId,
      isDefault: input.isDefault ?? false,
    });

    return address.isDefault
      ? this.saveAsDefault(userId, address)
      : this.userAddressRepository.save(address);
  }

  async update(
    userId: string,
    id: string,
    input: UpdateUserAddressInput,
  ): Promise<UserAddress> {
    const address = await this.findOne(userId, id);
    const administrativeAddress =
      input.provinceId !== undefined ||
      input.districtId !== undefined ||
      input.wardCode !== undefined
        ? await this.administrativeDivisionService.resolveAddress(
            input.provinceId ?? address.provinceId,
            input.districtId ?? address.districtId,
            input.wardCode ?? address.wardCode,
          )
        : {};
    this.userAddressRepository.merge(address, input, administrativeAddress);

    return input.isDefault === true
      ? this.saveAsDefault(userId, address)
      : this.userAddressRepository.save(address);
  }

  async remove(userId: string, id: string): Promise<void> {
    const result = await this.userAddressRepository.delete({ id, userId });
    if (!result.affected)
      throw new EntityNotFoundError(UserAddress, { id, userId });
  }

  private saveAsDefault(
    userId: string,
    address: UserAddress,
  ): Promise<UserAddress> {
    return this.userAddressRepository.manager.transaction(async (manager) => {
      await manager.update(
        UserAddress,
        { userId, isDefault: true },
        { isDefault: false },
      );
      return manager.save(UserAddress, address);
    });
  }
}
