import ms from 'ms';
import z from 'zod';

const payosSettingsSchema = z.object({
  clientId: z.string().min(1),
  apiKey: z.string().min(1),
  checksumKey: z.string().min(1),
  returnUrl: z.url({ protocol: /^https?$/ }),
  cancelUrl: z.url({ protocol: /^https?$/ }),
  timeoutMs: z.coerce
    .number()
    .int()
    .min(ms('5s'))
    .max(ms('1m'))
    .default(ms('30s')),
});

export type TPayosConfig = z.output<typeof payosSettingsSchema>;
export type TPaymentConfig = { payos: TPayosConfig };

export function parsePayosConfig(
  environment: NodeJS.ProcessEnv = process.env,
): TPayosConfig {
  const result = payosSettingsSchema.safeParse({
    clientId: environment.PAYOS_CLIENT_ID,
    apiKey: environment.PAYOS_API_KEY,
    checksumKey: environment.PAYOS_CHECKSUM_KEY,
    returnUrl: environment.PAYOS_RETURN_URL,
    cancelUrl: environment.PAYOS_CANCEL_URL,
    timeoutMs: environment.PAYOS_TIMEOUT_MS,
  });
  // Do not include validation input (which contains credentials) in exceptions.
  if (!result.success) {
    throw new Error('Invalid PayOS environment configuration');
  }
  return result.data;
}
