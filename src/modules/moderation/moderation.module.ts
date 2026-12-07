import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StorageModule } from '@/infrastructure/storage';
import { Product } from '@/modules/product/entities';
import { ProductModule } from '@/modules/product/product.module';

import { ProductModeration } from './entities';
import { ModerationController } from './moderation.controller';
import { ModerationService } from './moderation.service';

@Module({
  imports: [
    StorageModule,
    ProductModule,
    TypeOrmModule.forFeature([Product, ProductModeration]),
  ],
  controllers: [ModerationController],
  providers: [ModerationService],
  exports: [ModerationService],
})
export class ModerationModule {}
