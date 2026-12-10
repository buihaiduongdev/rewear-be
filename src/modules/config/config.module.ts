import { Global, Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';

import { ConfigService } from './config.service';
import {
  aiConfig,
  appConfig,
  authConfig,
  corsConfig,
  databaseConfig,
  mailConfig,
  paymentConfig,
  redisConfig,
  shippingConfig,
  storageConfig,
} from './configs';

@Global()
@Module({
  imports: [
    NestConfigModule.forRoot({
      cache: true,
      envFilePath: '.env',
      isGlobal: true,
      load: [
        aiConfig,
        appConfig,
        authConfig,
        corsConfig,
        databaseConfig,
        mailConfig,
        paymentConfig,
        redisConfig,
        shippingConfig,
        storageConfig,
      ],
    }),
  ],
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
