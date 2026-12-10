import ms from 'ms';
import z from 'zod';

export const paymentToggleSchema = z.enum(['true', 'false']).default('false');

export const payosSettingsSchema = z.object({
  clientId: z.string().min(1),
  apiKey: z.string().min(1),
  checksumKey: z.string().min(1),
  returnUrl: z.url(),
  cancelUrl: z.url(),
  timeoutMs: z.coerce
    .number()
    .int()
    .min(ms('5s'))
    .max(ms('1m'))
    .default(ms('30s')),
});
