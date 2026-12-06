import { faker } from '@faker-js/faker';
import type { DeepPartial } from 'typeorm';

import { ProductModeration } from '@/modules/product-moderation/entities';

import { BaseFactory } from './base.factory';

export class ProductModerationFactory extends BaseFactory<ProductModeration> {
  definition(): DeepPartial<ProductModeration> {
    return {
      productId: faker.string.uuid(),
      version: 1,
      reason: null,
    };
  }
}
