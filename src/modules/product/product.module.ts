import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AiInfrastructureModule } from '@/infrastructure/ai/ai-infrastructure.module';
import { StorageModule } from '@/infrastructure/storage';
import { AuthorizationModule } from '@/modules/authorization/authorization.module';
import { Category } from '@/modules/category/entities';
import { ProductMedia } from '@/modules/media/entities';
import { Shop } from '@/modules/shop/entities';

import { Product } from './entities';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
  imports: [
    AiInfrastructureModule,
    StorageModule,
    AuthorizationModule,
    TypeOrmModule.forFeature([Product, ProductMedia, Category, Shop]),
  ],
  controllers: [ProductController],
  providers: [ProductService],
  exports: [ProductService],
})
export class ProductModule {}
