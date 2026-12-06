import { paginate, type Paginated, type PaginateQuery } from 'nestjs-paginate';
import type { Repository, SelectQueryBuilder } from 'typeorm';

import type { StorageService } from '@/infrastructure/storage';

import { Product } from './entities';
import { PRODUCT_PAGINATION_CONFIG } from './pagination.config';
import { type ProductView, toProductResponse } from './schemas/product.schema';

export function createProductQueryBuilder(repository: Repository<Product>) {
  return repository
    .createQueryBuilder('product')
    .leftJoinAndSelect('product.category', 'category')
    .leftJoinAndSelect('product.shop', 'shop')
    .leftJoinAndSelect('shop.logoMedia', 'shopLogo')
    .leftJoinAndSelect('product.media', 'productMedia')
    .leftJoinAndSelect('productMedia.media', 'media');
}

export async function paginateProducts(
  builder: SelectQueryBuilder<Product>,
  query: PaginateQuery,
  storage: StorageService,
): Promise<Paginated<ProductView>> {
  const result = await paginate(query, builder, PRODUCT_PAGINATION_CONFIG);
  return {
    ...result,
    data: result.data.map((product) => toProductResponse(product, storage)),
  };
}

export async function findManagedProduct(
  repository: Repository<Product>,
  id: string,
  storage: StorageService,
  shopId?: string,
): Promise<ProductView> {
  const product = await repository.findOneOrFail({
    where: { id, ...(shopId && { shopId }) },
    relations: {
      category: true,
      shop: { logoMedia: true },
      media: { media: true },
    },
  });
  return toProductResponse(product, storage);
}
