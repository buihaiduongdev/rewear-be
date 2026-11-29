import { MODULE_METADATA } from '@nestjs/common/constants';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';

import { ShopFollowModule } from '@/modules/shop-follows/shop-follow.module';
import { ShopFollowService } from '@/modules/shop-follows/shop-follow.service';

describe('canonical follow route contract', () => {
  it('publishes unique authenticated canonical and legacy operations', async () => {
    const controllers = Reflect.getMetadata(
      MODULE_METADATA.CONTROLLERS,
      ShopFollowModule,
    );
    const module = await Test.createTestingModule({
      controllers,
      providers: [{ provide: ShopFollowService, useValue: {} }],
    }).compile();
    const app = module.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    try {
      const doc = SwaggerModule.createDocument(
        app,
        new DocumentBuilder().addBearerAuth().build(),
      );
      for (const path of [
        '/api/users/me/followed-shops',
        '/api/shops/{shopId}/follow',
        '/api/shop-follows',
        '/api/shop-follows/shops/{shopId}',
      ])
        expect(doc.paths).toHaveProperty(path);
      const operations = Object.values(doc.paths).flatMap((path) =>
        Object.values(path!),
      );
      const ids = operations.map((operation) => operation.operationId);
      expect(new Set(ids).size).toBe(ids.length);
      for (const operation of operations)
        expect(operation.security).toEqual([{ bearer: [] }]);
    } finally {
      await app.close();
    }
  });
});
