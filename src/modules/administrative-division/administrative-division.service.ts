import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ShippingService } from '@/infrastructure/shipping';

import type {
  AdministrativeDistrict,
  AdministrativeProvince,
  AdministrativeWard,
  ResolvedVietnamAddress,
} from './schemas';

const DIVISION_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

type CacheEntry<T> = { value: T; expiresAt: number };

@Injectable()
export class AdministrativeDivisionService {
  private provincesCache: CacheEntry<readonly AdministrativeProvince[]> | null =
    null;
  private readonly districtsCache = new Map<
    number,
    CacheEntry<readonly AdministrativeDistrict[]>
  >();
  private readonly wardsCache = new Map<
    number,
    CacheEntry<readonly AdministrativeWard[]>
  >();

  constructor(private readonly ghn: ShippingService) {}

  async findAllProvinces(): Promise<readonly AdministrativeProvince[]> {
    const now = Date.now();
    if (this.provincesCache && this.provincesCache.expiresAt > now) {
      return this.provincesCache.value;
    }
    try {
      const raw = await this.ghn.provinces();
      const filtered = (raw || []).filter(
        (p) => !/(^Test|\b02\b)/i.test(p.name),
      );
      if (filtered.length > 0) {
        this.provincesCache = {
          value: filtered,
          expiresAt: now + DIVISION_CACHE_TTL_MS,
        };
      }
      return filtered;
    } catch {
      return this.provincesCache?.value ?? [];
    }
  }

  async findDistrictsByProvinceId(
    provinceId: number,
  ): Promise<readonly AdministrativeDistrict[]> {
    const now = Date.now();
    const cached = this.districtsCache.get(provinceId);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }
    try {
      const raw = await this.ghn.districts(provinceId);
      const mapped = (raw || []).map((d) => ({
        id: d.id,
        name: d.name,
        provinceId,
      }));
      if (mapped.length > 0) {
        this.districtsCache.set(provinceId, {
          value: mapped,
          expiresAt: now + DIVISION_CACHE_TTL_MS,
        });
      }
      return mapped;
    } catch {
      if (cached) return cached.value;
      throw new NotFoundException('Administrative province not found');
    }
  }

  async findWardsByDistrictId(
    districtId: number,
  ): Promise<readonly AdministrativeWard[]> {
    const now = Date.now();
    const cached = this.wardsCache.get(districtId);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }
    try {
      const raw = await this.ghn.wards(districtId);
      const mapped = (raw || []).map((w) => ({
        code: w.id,
        name: w.name,
        districtId,
      }));
      if (mapped.length > 0) {
        this.wardsCache.set(districtId, {
          value: mapped,
          expiresAt: now + DIVISION_CACHE_TTL_MS,
        });
      }
      return mapped;
    } catch {
      return cached?.value ?? [];
    }
  }

  async resolveAddress(
    provinceId: number,
    districtId: number,
    wardCode: string,
  ): Promise<ResolvedVietnamAddress> {
    const [provinces, districts, wards] = await Promise.all([
      this.findAllProvinces(),
      this.findDistrictsByProvinceId(provinceId).catch(
        (): readonly AdministrativeDistrict[] => [],
      ),
      this.findWardsByDistrictId(districtId),
    ]);

    const province = provinces.find((p) => p.id === provinceId);
    if (!province) throw new BadRequestException('Invalid province ID');

    const district = districts.find((d) => d.id === districtId);
    if (!district) throw new BadRequestException('Invalid district ID');

    const ward = wards.find((w) => w.code === wardCode);
    if (!ward) throw new BadRequestException('Invalid ward code');

    return {
      provinceId: province.id,
      provinceName: province.name,
      districtId: district.id,
      districtName: district.name,
      wardCode: ward.code,
      wardName: ward.name,
    };
  }
}
