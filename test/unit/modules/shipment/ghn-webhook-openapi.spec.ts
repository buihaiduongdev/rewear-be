import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Test } from '@nestjs/testing';

import { ShipmentController } from '@/modules/shipment/shipment.controller';
import { ShipmentService } from '@/modules/shipment/shipment.service';

it('documents the GHN secret as optional for local simulation', async () => {
  const module = await Test.createTestingModule({
    controllers: [ShipmentController],
    providers: [{ provide: ShipmentService, useValue: {} }],
  }).compile();
  const app = module.createNestApplication();
  try {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().build(),
    );
    const headers = document.paths['/shipments/ghn/webhook'].post?.parameters;
    expect(headers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'x-ghn-webhook-secret',
          in: 'header',
          required: false,
        }),
      ]),
    );
  } finally {
    await app.close();
  }
});
