import 'dotenv/config';
import { In } from 'typeorm';

import { AppDataSource } from '@/database/data-source';
import {
  ghnResponseSchema,
  ghnShopPageSchema,
  type GhnShopRecord,
} from '@/infrastructure/shipping/provider/ghn/schemas/ghn-shipping.schema';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shop } from '@/modules/shop/entities';

import { SEED_SHOPS } from './catalog';

const DEFAULT_GHN_BASE_URL = 'https://dev-online-gateway.ghn.vn';
const FALLBACK_SEED_GHN_SHOP_IDS: Record<string, number> = {
  'Second Story': 242676,
  'The Vintage Edit': 242502,
  'Little Wardrobe': 242612,
};

function normalizeText(value: string) {
  return value.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

function matchesSeedShop(
  ghnShop: GhnShopRecord,
  shopName: string,
  location: PickupLocation,
) {
  return (
    normalizeText(ghnShop.name) === normalizeText(shopName) &&
    normalizeText(ghnShop.phone) === normalizeText(location.phone) &&
    normalizeText(ghnShop.address) === normalizeText(location.addressLine1) &&
    ghnShop.district_id === location.districtId &&
    ghnShop.ward_code === location.wardCode
  );
}

async function fetchOwnedGhnShops(
  baseUrl: string,
  token: string,
): Promise<GhnShopRecord[]> {
  const shops: GhnShopRecord[] = [];
  let offset = 0;

  for (let page = 0; page < 50; page++) {
    const response = await fetch(
      `${baseUrl}/shiip/public-api/v2/shop/all?offset=${offset}&limit=100`,
      {
        headers: { Token: token },
        signal: AbortSignal.timeout(10_000),
      },
    );
    const body = ghnResponseSchema.parse(await response.json());
    if (!response.ok || body.code !== 200) {
      throw new Error(
        `GHN /v2/shop/all failed (${response.status}, code=${body.code})`,
      );
    }
    const pageData = ghnShopPageSchema.parse(body.data);
    shops.push(...pageData.shops);
    if (
      pageData.shops.length < 100 ||
      (typeof pageData.last_offset === 'number' &&
        offset + pageData.shops.length >= pageData.last_offset)
    ) {
      break;
    }
    offset += 100;
  }

  return shops.filter((shop) => shop.status === 1);
}

async function connectSeedGhnShops() {
  const token = process.env.GHN_TOKEN?.trim();
  if (!token) {
    throw new Error('GHN_TOKEN is required to fetch existing GHN shops');
  }
  const baseUrl = (process.env.GHN_BASE_URL || DEFAULT_GHN_BASE_URL).replace(
    /\/+$/,
    '',
  );

  let ghnShops: GhnShopRecord[] = [];
  let ghnFetchError: unknown = null;
  try {
    ghnShops = await fetchOwnedGhnShops(baseUrl, token);
  } catch (error: unknown) {
    ghnFetchError = error;
    console.warn(
      '[warn] GHN /v2/shop/all unavailable, using cached seed GHN shop IDs:',
      error instanceof Error ? error.message : String(error),
    );
  }
  if (ghnShops.length === 0 && !ghnFetchError) {
    throw new Error('No active GHN shops found for the configured GHN_TOKEN');
  }

  await AppDataSource.initialize();
  try {
    const shopRepo = AppDataSource.getRepository(Shop);
    const pickupRepo = AppDataSource.getRepository(PickupLocation);

    const seedShops = await shopRepo.findBy({
      name: In(SEED_SHOPS.map((item) => item.name)),
    });
    const allLocations = await pickupRepo.find();
    const usedGhnIds = new Set(
      allLocations
        .map((loc) => loc.ghnShopId)
        .filter((id): id is number => typeof id === 'number'),
    );

    let updatedCount = 0;
    for (const shop of seedShops) {
      const location = allLocations.find((loc) => loc.shopId === shop.id);
      if (!location) continue;

      if (
        location.ghnSyncStatus === 'CONNECTED' &&
        location.ghnShopId &&
        ghnShops.some((item) => item._id === location.ghnShopId)
      ) {
        console.log(
          `[skip] ${shop.name}: already connected (ghnShopId=${location.ghnShopId})`,
        );
        continue;
      }

      const candidate =
        ghnShops.find(
          (item) =>
            !usedGhnIds.has(item._id) &&
            matchesSeedShop(item, shop.name, location),
        ) ?? ghnShops.find((item) => !usedGhnIds.has(item._id));

      const fallbackShopId = ghnFetchError
        ? FALLBACK_SEED_GHN_SHOP_IDS[shop.name]
        : undefined;

      if (!candidate && !fallbackShopId) {
        console.warn(
          `[warn] ${shop.name}: no unused active GHN shopId left on this token`,
        );
        continue;
      }

      const resolvedShopId = candidate?._id ?? fallbackShopId!;
      const resolvedLabel = candidate
        ? candidate.name
        : 'cached sandbox shopId';

      if (location.ghnShopId) {
        usedGhnIds.delete(location.ghnShopId);
      }
      location.ghnShopId = resolvedShopId;
      location.ghnSyncStatus = 'CONNECTED';
      await pickupRepo.save(location);
      usedGhnIds.add(resolvedShopId);
      updatedCount += 1;
      console.log(
        `[connected] ${shop.name} -> ghnShopId=${resolvedShopId} (${resolvedLabel})`,
      );
    }

    console.log(
      `Synced GHN pickup locations for ${updatedCount} seed shop(s).`,
    );
  } finally {
    await AppDataSource.destroy();
  }
}

connectSeedGhnShops().catch((error: unknown) => {
  console.error('Failed to connect seed GHN shops:', error);
  process.exitCode = 1;
});
