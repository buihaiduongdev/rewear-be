import type { PaginateConfig } from 'nestjs-paginate';

import { Shop } from './entities';
import { ShopFollow } from './entities/shop-follow.entity';

export const SHOP_PAGINATION_CONFIG: PaginateConfig<Shop> = {
  sortableColumns: ['createdAt', 'id', 'name'],
  defaultSortBy: [
    ['createdAt', 'DESC'],
    ['id', 'DESC'],
  ],
  defaultLimit: 20,
  maxLimit: 100,
};

export const SHOP_FOLLOW_PAGINATION_CONFIG: PaginateConfig<ShopFollow> = {
  sortableColumns: ['createdAt', 'id'],
  defaultSortBy: [
    ['createdAt', 'DESC'],
    ['id', 'DESC'],
  ],
  defaultLimit: 20,
  maxLimit: 100,
};
