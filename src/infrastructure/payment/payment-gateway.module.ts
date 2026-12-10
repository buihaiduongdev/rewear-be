import { Module } from '@nestjs/common';

import { PaymentGatewayService } from './payment-gateway.service';
import { PayosModule } from './provider/payos/payos.module';

@Module({
  imports: [PayosModule],
  providers: [PaymentGatewayService],
  exports: [PaymentGatewayService],
})
export class PaymentGatewayModule {}
