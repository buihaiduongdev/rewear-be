import { Module } from '@nestjs/common';

import { GhnShippingModule } from './provider/ghn/ghn-shipping.module';
import { ShippingService } from './shipping.service';

@Module({
  imports: [GhnShippingModule],
  providers: [ShippingService],
  exports: [ShippingService],
})
export class ShippingModule {}
