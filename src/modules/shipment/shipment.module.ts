import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ShippingModule } from '@/infrastructure/shipping';
import { AdministrativeDivisionModule } from '@/modules/administrative-division';
import { AuthorizationModule } from '@/modules/authorization/authorization.module';
import { DisputeModule } from '@/modules/dispute/dispute.module';
import { OrderModule } from '@/modules/order/order.module';
import { ProductModule } from '@/modules/product';

import { PickupLocation } from './entities/pickup-location.entity';
import { Shipment } from './entities/shipment.entity';
import { PickupLocationController } from './pickup-location.controller';
import { PickupLocationService } from './pickup-location.service';
import { ShipmentController } from './shipment.controller';
import { ShipmentService } from './shipment.service';
import { ShipmentWorker } from './shipment.worker';
import { ShippingController } from './shipping.controller';

@Module({
  imports: [
    OrderModule,
    DisputeModule,
    AuthorizationModule,
    ProductModule,
    AdministrativeDivisionModule,
    ShippingModule,
    TypeOrmModule.forFeature([Shipment, PickupLocation]),
  ],
  providers: [PickupLocationService, ShipmentService, ShipmentWorker],
  controllers: [
    ShipmentController,
    ShippingController,
    PickupLocationController,
  ],
  exports: [ShipmentService],
})
export class ShipmentModule {}
