import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

import type { aiConfig } from './configs/ai.config';
import {
  TAppConfig,
  TAuthConfig,
  TCorsConfig,
  TDatabaseConfig,
  TMailConfig,
  TPaymentConfig,
  TRedisConfig,
  TShippingConfig,
  TStorageConfig,
} from './schemas';

@Injectable()
export class ConfigService {
  constructor(
    private readonly configService: NestConfigService<
      {
        ai: ReturnType<typeof aiConfig>;
        app: TAppConfig;
        auth: TAuthConfig;
        cors: TCorsConfig;
        database: TDatabaseConfig;
        mail: TMailConfig;
        payment: TPaymentConfig;
        redis: TRedisConfig;
        shipping: TShippingConfig;
        storage: TStorageConfig;
      },
      true
    >,
  ) {}

  get ai() {
    return this.configService.get('ai', { infer: true });
  }

  get app(): TAppConfig {
    return this.configService.get('app', { infer: true });
  }

  get cors(): TCorsConfig {
    return this.configService.get('cors', { infer: true });
  }

  get database(): TDatabaseConfig {
    return this.configService.get('database', { infer: true });
  }

  get auth(): TAuthConfig {
    return this.configService.get('auth', { infer: true });
  }

  get mail(): TMailConfig {
    return this.configService.get('mail', { infer: true });
  }

  get payment(): TPaymentConfig {
    return this.configService.get('payment', { infer: true });
  }

  get redis(): TRedisConfig {
    return this.configService.get('redis', { infer: true });
  }

  get shipping(): TShippingConfig {
    return this.configService.get('shipping', { infer: true });
  }

  get storage(): TStorageConfig {
    return this.configService.get('storage', { infer: true });
  }
}
