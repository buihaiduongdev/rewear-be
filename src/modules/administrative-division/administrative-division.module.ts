import { Module } from '@nestjs/common';

import { ShippingModule } from '@/infrastructure/shipping';

import { AdministrativeDivisionController } from './administrative-division.controller';
import { AdministrativeDivisionService } from './administrative-division.service';

@Module({
  imports: [ShippingModule],
  controllers: [AdministrativeDivisionController],
  providers: [AdministrativeDivisionService],
  exports: [AdministrativeDivisionService],
})
export class AdministrativeDivisionModule {}
