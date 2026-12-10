import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { PaymentGatewayModule } from '@/infrastructure/payment';
import { CheckoutModule } from '@/modules/checkout/checkout.module';
import { Order } from '@/modules/order/entities';
import { WalletModule } from '@/modules/wallet/wallet.module';

import { PaymentAttempt, PaymentRefund } from './entities';
import { PaymentController } from './payment.controller';
import { PaymentPricing } from './payment.pricing';
import { PaymentService } from './payment.service';
import { PaymentWorker } from './payment.worker';

@Module({
  imports: [
    PaymentGatewayModule,
    CheckoutModule,
    forwardRef(() => WalletModule),
    TypeOrmModule.forFeature([PaymentAttempt, PaymentRefund, Order]),
  ],
  controllers: [PaymentController],
  providers: [PaymentPricing, PaymentService, PaymentWorker],
  exports: [PaymentService, PaymentPricing],
})
export class PaymentModule {}
