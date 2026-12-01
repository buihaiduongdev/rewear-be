import { randomUUID } from 'node:crypto';

import type { DataSource, DeepPartial } from 'typeorm';

import { AuthProvider } from '@/modules/auth/enums';
import { Media } from '@/modules/media/entities';
import { MediaType } from '@/modules/media/enums';
import { Shop } from '@/modules/shop/entities';
import { User } from '@/modules/user/entities';

export async function createShopWithLogo(
  db: DataSource,
  input: DeepPartial<Shop>,
) {
  const user = await db.getRepository(User).save({
    email: `${randomUUID()}@shop-fixture.test`,
    fullName: 'Shop fixture',
    provider: AuthProvider.CREDENTIALS,
  });
  const logo = await db.getRepository(Media).save({
    uploadedById: user.id,
    storageKey: `test/shop-logo/${randomUUID()}.jpg`,
    visibility: 'public',
    mediaType: MediaType.IMAGE,
    mimeType: 'image/jpeg',
    sizeBytes: 1024,
    isAttached: true,
  });
  return db.getRepository(Shop).save({ ...input, logoMediaId: logo.id });
}
