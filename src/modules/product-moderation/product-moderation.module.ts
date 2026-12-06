import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StorageModule } from '@/infrastructure/storage';
import { Product } from '@/modules/product/entities';

import { ProductModeration } from './entities';
import { ProductModerationController } from './product-moderation.controller';
import { ProductModerationService } from './product-moderation.service';

@Module({
  imports: [
    StorageModule,
    TypeOrmModule.forFeature([Product, ProductModeration]),
  ],
  controllers: [ProductModerationController],
  providers: [ProductModerationService],
  exports: [ProductModerationService],
})
export class ProductModerationModule {}
