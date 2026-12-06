import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StorageModule } from '@/infrastructure/storage';
import { AuthorizationModule } from '@/modules/authorization/authorization.module';
import { Category } from '@/modules/category/entities';
import { ProductMedia } from '@/modules/media/entities';
import { ProductModerationModule } from '@/modules/product-moderation/product-moderation.module';
import { Shop } from '@/modules/shop/entities';

import { Product } from './entities';
import { GeminiService } from './gemini.service';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
  imports: [
    StorageModule,
    AuthorizationModule,
    ProductModerationModule,
    TypeOrmModule.forFeature([Product, ProductMedia, Category, Shop]),
  ],
  controllers: [ProductController],
  providers: [ProductService, GeminiService],
  exports: [ProductService, GeminiService],
})
export class ProductModule {}
