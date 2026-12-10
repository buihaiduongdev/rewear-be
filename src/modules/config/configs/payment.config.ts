import { registerAs } from '@nestjs/config';

import { parsePayosConfig, type TPaymentConfig } from '../schemas';

export const paymentConfig = registerAs('payment', (): TPaymentConfig => ({
  payos: parsePayosConfig(process.env),
}));
