import z from 'zod';

const DEFAULT_GHN_BASE_URL = 'https://dev-online-gateway.ghn.vn';

export const shippingSchema = z.object({
  ghn: z.object({
    baseUrl: z
      .url({ protocol: /^https?$/ })
      .default(DEFAULT_GHN_BASE_URL)
      .transform((value) => value.replace(/\/+$/, '')),
    token: z.string().trim().min(1),
  }),
});

export type TShippingConfig = z.infer<typeof shippingSchema>;
