import z from 'zod';

export const redisSchema = z.object({
  host: z.string().min(1).default('127.0.0.1'),
  port: z.coerce.number().int().min(1).max(65535).default(6379),
  username: z.string().min(1).optional(),
  password: z.string().min(1).optional(),
  tls: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
});

export type TRedisConfig = z.infer<typeof redisSchema>;
