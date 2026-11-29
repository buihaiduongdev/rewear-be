import { registerAs } from '@nestjs/config';

import { redisSchema } from '../schemas';

export const redisConfig = registerAs('redis', () =>
  redisSchema.parse({
    host: process.env.REDIS_HOST || undefined,
    port: process.env.REDIS_PORT || undefined,
    username: process.env.REDIS_USERNAME || undefined,
    password: process.env.REDIS_PASSWORD || undefined,
    tls: process.env.REDIS_TLS || undefined,
  }),
);
