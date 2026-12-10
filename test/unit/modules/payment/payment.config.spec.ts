import { parsePayosConfig } from '@/modules/config/schemas';
import {
  createPaymentSchema,
  payosWebhookSchema,
} from '@/modules/payment/schemas/payment.schema';

describe('PayOS gateway configuration and request validation', () => {
  it('parses valid PayOS credentials and rejects incomplete configuration without leaking secrets', () => {
    const parsed = parsePayosConfig({
      PAYOS_CLIENT_ID: 'client-id',
      PAYOS_API_KEY: 'api-key',
      PAYOS_CHECKSUM_KEY: 'checksum-key',
      PAYOS_RETURN_URL: 'https://frontend.example/payment-result',
      PAYOS_CANCEL_URL: 'https://frontend.example/payment-cancel',
    });
    expect(parsed).toEqual({
      clientId: 'client-id',
      apiKey: 'api-key',
      checksumKey: 'checksum-key',
      returnUrl: 'https://frontend.example/payment-result',
      cancelUrl: 'https://frontend.example/payment-cancel',
      timeoutMs: 30000,
    });
    expect(() =>
      parsePayosConfig({
        PAYOS_CHECKSUM_KEY: 'not-for-logs',
      }),
    ).toThrow('Invalid PayOS environment configuration');
    expect(() =>
      parsePayosConfig({
        PAYOS_CLIENT_ID: 'client-id',
        PAYOS_API_KEY: 'api-key',
        PAYOS_CHECKSUM_KEY: 'checksum-key',
        PAYOS_RETURN_URL: 'javascript:alert(1)',
        PAYOS_CANCEL_URL: 'https://frontend.example/payment-cancel',
      }),
    ).toThrow('Invalid PayOS environment configuration');
    expect(() =>
      parsePayosConfig({
        PAYOS_CLIENT_ID: 'client-id',
        PAYOS_API_KEY: 'api-key',
        PAYOS_CHECKSUM_KEY: 'checksum-key',
        PAYOS_RETURN_URL: 'https://frontend.example/payment-result',
        PAYOS_CANCEL_URL: 'https://frontend.example/payment-cancel',
        PAYOS_TIMEOUT_MS: '1000',
      }),
    ).toThrow('Invalid PayOS environment configuration');
  });

  it('requires a server idempotency key and rejects client prices or malformed webhook payloads', () => {
    const requestId = '7ecf9b7f-fcd2-4ab2-8768-c17773433b68';
    expect(createPaymentSchema.safeParse({ requestId }).success).toBe(true);
    expect(
      createPaymentSchema.safeParse({ requestId, amount: 1 }).success,
    ).toBe(false);
    expect(
      createPaymentSchema.safeParse({ requestId, shippingFee: 0 }).success,
    ).toBe(false);
    expect(
      payosWebhookSchema.safeParse({ data: { amount: '230000' } }).success,
    ).toBe(false);
  });
});
