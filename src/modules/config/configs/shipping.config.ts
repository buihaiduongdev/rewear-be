import { registerAs } from '@nestjs/config';

import { shippingSchema, type TShippingConfig } from '../schemas';

export const shippingConfig = registerAs('shipping', (): TShippingConfig =>
  shippingSchema.parse({
    ghn: {
      baseUrl: process.env.GHN_BASE_URL || undefined,
      token: process.env.GHN_TOKEN || undefined,
      shopId: process.env.GHN_SHOP_ID || undefined,
    },
  }),
);
