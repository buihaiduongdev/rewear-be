import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StorageModule } from '@/infrastructure/storage';
import { MediaModule } from '@/modules/media/media.module';

import { ShopKyc } from './entities';
import { ShopKycController } from './shop-kyc.controller';
import { ShopKycService } from './shop-kyc.service';

@Module({
  imports: [StorageModule, MediaModule, TypeOrmModule.forFeature([ShopKyc])],
  providers: [ShopKycService],
  controllers: [ShopKycController],
})
export class ShopKycModule {}
