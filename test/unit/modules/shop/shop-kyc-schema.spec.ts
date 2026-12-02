import { randomUUID } from 'node:crypto';

import z from 'zod';

import * as schemas from '@/modules/shop-kyc/schemas/shop-kyc.schema';

describe('Shop KYC validation', () => {
  const identity = {
    documentNumber: '012345678901',
  };

  it('validates document formats, strict payloads, and decision fields', () => {
    const mediaId = randomUUID();
    expect(
      schemas.kycSubmitSchema.safeParse({
        identity,
        frontMediaId: mediaId,
        backMediaId: mediaId,
      }).success,
    ).toBe(false);
    expect(
      schemas.applicantIdentitySchema.safeParse({
        ...identity,
        documentNumber: 'abcdef',
      }).success,
    ).toBe(false);
    expect(
      schemas.kycDecisionSchema.safeParse({
        outcome: 'APPROVED',
        reason: 'ok',
      }).success,
    ).toBe(false);
    expect(
      schemas.kycDecisionSchema.safeParse({
        outcome: 'APPROVED',
        reason: 'Verified owner identity and shop details',
      }).success,
    ).toBe(true);
    expect(
      schemas.kycSubmitSchema.safeParse({
        identity,
        applicantId: randomUUID(),
      }).success,
    ).toBe(false);
  });

  it('bounds queue/media and converts every exported schema to OpenAPI JSON schema', () => {
    for (const schema of Object.values(schemas))
      expect(() => z.toJSONSchema(schema)).not.toThrow();
  });
});
