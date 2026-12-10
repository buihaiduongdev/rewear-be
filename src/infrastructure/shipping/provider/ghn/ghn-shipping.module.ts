import { Module } from '@nestjs/common';

import { SHIPPING_PROVIDER } from '../../shipping.interface';
import { GhnShippingService } from './ghn-shipping.service';

@Module({
  providers: [{ provide: SHIPPING_PROVIDER, useClass: GhnShippingService }],
  exports: [SHIPPING_PROVIDER],
})
export class GhnShippingModule {}
