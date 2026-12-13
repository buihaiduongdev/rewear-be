import { Module } from '@nestjs/common';

import { StorageModule } from '@/infrastructure/storage';
import { MediaModule } from '@/modules/media/media.module';
import { OrderModule } from '@/modules/order/order.module';
import { PaymentModule } from '@/modules/payment/payment.module';
import { ShopFinanceModule } from '@/modules/shop-finance/shop-finance.module';

import { CodReceiptService } from './cod-receipt.service';
import { CodController } from './cod.controller';
import { CodService } from './cod.service';

@Module({
  imports: [
    OrderModule,
    PaymentModule,
    ShopFinanceModule,
    MediaModule,
    StorageModule,
  ],
  providers: [CodService, CodReceiptService],
  controllers: [CodController],
  exports: [CodService],
})
export class CodModule {}
