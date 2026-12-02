import type { PaginateConfig } from 'nestjs-paginate';

import { ShopKyc } from './entities';

export const SHOP_KYC_PAGINATION_CONFIG: PaginateConfig<ShopKyc> = {
  sortableColumns: ['createdAt', 'id'],
  defaultSortBy: [
    ['createdAt', 'DESC'],
    ['id', 'DESC'],
  ],
  defaultLimit: 50,
  maxLimit: 100,
};
