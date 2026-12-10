import { Module } from '@nestjs/common';

import { PAYMENT_GATEWAY_PROVIDER } from '../../payment-gateway.interface';
import { PayosService } from './payos.service';

@Module({
  providers: [{ provide: PAYMENT_GATEWAY_PROVIDER, useClass: PayosService }],
  exports: [PAYMENT_GATEWAY_PROVIDER],
})
export class PayosModule {}
