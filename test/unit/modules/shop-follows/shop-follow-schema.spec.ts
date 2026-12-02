import { randomUUID } from 'node:crypto';

import z from 'zod';

import * as schemas from '@/modules/shop/schemas/shop.schema';

describe('Shop Follow contracts', () => {
  it('rejects client-supplied ownership', () => {
    expect(
      schemas.shopFollowInputSchema.safeParse({ userId: randomUUID() }).success,
    ).toBe(false);
    expect(schemas.shopFollowInputSchema.parse(undefined)).toEqual({});
  });
  it('describes all API contracts with JSON-compatible dates', () => {
    for (const schema of Object.values(schemas))
      expect(() => z.toJSONSchema(schema, { io: 'input' })).not.toThrow();
  });
});
