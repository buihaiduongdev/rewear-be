import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { GhnSandboxAdapter } from '@/infrastructure/shipping/adapters/ghn-sandbox.adapter';
import { GhnShipmentClient } from '@/infrastructure/shipping/clients/ghn-shipment.client';
import { GhnShopClient } from '@/infrastructure/shipping/clients/ghn-shop.client';
import { AdministrativeDivisionModule } from '@/modules/administrative-division';
import { AuthorizationModule } from '@/modules/authorization/authorization.module';
import { OrderModule } from '@/modules/order/order.module';
import { ProductModule } from '@/modules/product';

import { PickupLocation } from './entities/pickup-location.entity';
import { Shipment } from './entities/shipment.entity';
import { GhnConnectionAdminController } from './ghn-connection-admin.controller';
import { PickupLocationController } from './pickup-location.controller';
import { PickupLocationService } from './pickup-location.service';
import { ShipmentController } from './shipment.controller';
import { ShipmentService } from './shipment.service';
import { ShipmentWorker } from './shipment.worker';
import { ShippingController } from './shipping.controller';

@Module({
  imports: [
    OrderModule,
    AuthorizationModule,
    ProductModule,
    AdministrativeDivisionModule,
    TypeOrmModule.forFeature([Shipment, PickupLocation]),
  ],
  providers: [
    GhnSandboxAdapter,
    GhnShipmentClient,
    GhnShopClient,
    PickupLocationService,
    ShipmentService,
    ShipmentWorker,
  ],
  controllers: [
    ShipmentController,
    ShippingController,
    PickupLocationController,
    GhnConnectionAdminController,
  ],
  exports: [ShipmentService],
})
export class ShipmentModule {}
