import {
  paymentToggleSchema,
  payosSettingsSchema,
} from './schemas/payment-config.schema';

export const PAYOS_CLIENT = Symbol('PAYOS_CLIENT');

export function readPayosSettings(
  environment: NodeJS.ProcessEnv = process.env,
) {
  const enabled = paymentToggleSchema.parse(environment.PAYOS_ENABLED);
  if (enabled === 'false') return null;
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
