import { redisSchema } from '@/modules/config/schemas/redis.schema';

describe('Redis configuration', () => {
  it('accepts a username and enables TLS explicitly', () => {
    expect(redisSchema.parse({ username: 'user', tls: 'true' })).toMatchObject({
      username: 'user',
      tls: true,
    });
  });

  it('keeps TLS disabled for local Redis by default', () => {
    expect(redisSchema.parse({})).toMatchObject({ tls: false });
  });

  it('rejects invalid TLS values', () => {
    expect(redisSchema.safeParse({ tls: 'invalid' }).success).toBe(false);
  });
});
