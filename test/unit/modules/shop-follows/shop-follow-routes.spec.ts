import { RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';

import { ShopController } from '@/modules/shop/shop.controller';

describe('shop follow routes', () => {
  it.each([
    ['findFollowedShops', RequestMethod.GET, 'users/me/followed-shops'],
    ['followState', RequestMethod.GET, 'shops/:shopId/follow'],
    ['follow', RequestMethod.PUT, 'shops/:shopId/follow'],
    ['unfollow', RequestMethod.DELETE, 'shops/:shopId/follow'],
  ])('%s exposes the expected route', (method, httpMethod, path) => {
    const handler = ShopController.prototype[method as keyof ShopController];
    expect(Reflect.getMetadata(PATH_METADATA, ShopController)).toBe('/');
    expect(Reflect.getMetadata(PATH_METADATA, handler)).toBe(path);
    expect(Reflect.getMetadata(METHOD_METADATA, handler)).toBe(httpMethod);
  });
});
