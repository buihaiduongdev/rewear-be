import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import { safeBalanceSchema } from '@/common/schemas/money.schema';
import type {
  CheckoutAddress,
  CheckoutItem,
} from '@/modules/checkout/schemas/checkout.schema';

import {
  PAYMENT_ATTEMPT_STATE,
  PAYMENT_CAPTURE_DISPOSITION,
  PAYMENT_PROVIDER,
  PAYMENT_PROVIDER_OUTCOME,
  PAYMENT_REFUND_STATUS,
} from '../constants/payment.constant';

export type PaymentProvider =
  (typeof PAYMENT_PROVIDER)[keyof typeof PAYMENT_PROVIDER];
export type AttemptState =
  (typeof PAYMENT_ATTEMPT_STATE)[keyof typeof PAYMENT_ATTEMPT_STATE];
export type ProviderOutcome =
  (typeof PAYMENT_PROVIDER_OUTCOME)[keyof typeof PAYMENT_PROVIDER_OUTCOME];
export type CaptureDisposition =
  (typeof PAYMENT_CAPTURE_DISPOSITION)[keyof typeof PAYMENT_CAPTURE_DISPOSITION];

export interface PaymentOrderSnapshot {
  coinDiscount?: number;
  checkoutOrderId: string;
  shopId: string;
  shopName: string;
  subtotal: number;
  shippingFee: number;
  address: CheckoutAddress;
  items: CheckoutItem[];
}

export const createPaymentSchema = z.strictObject({ requestId: z.uuid() });

export const paymentViewSchema = z.object({
  id: z.uuid(),
  checkoutId: z.uuid(),
  provider: z.enum(PAYMENT_PROVIDER).default(PAYMENT_PROVIDER.PAYOS),
  amount: z.number().int(),
  state: z.enum(PAYMENT_ATTEMPT_STATE),
  payUrl: z.url().nullable(),
  paidAt: dateTimeSchema.nullable(),
});

export const paymentRefundHistorySchema = z.object({
  refunds: z.array(
    z.object({
      paymentId: z.uuid(),
      checkoutId: z.uuid(),
      provider: z.enum(['PAYOS', 'MOMO']),
      providerTransId: z.string().nullable(),
      amount: safeBalanceSchema.nullable(),
      state: z.enum(PAYMENT_REFUND_STATUS),
      createdAt: dateTimeSchema,
    }),
  ),
});

export const paymentRefundQuerySchema = z.object({
  state: z.enum(PAYMENT_REFUND_STATUS).optional(),
});

export type PaymentRefundQuery = z.infer<typeof paymentRefundQuerySchema>;

export const payosWebhookSchema = z.object({
  code: z.string(),
  desc: z.string(),
  success: z.boolean().optional(),
  data: z
    .object({
      orderCode: safeBalanceSchema,
      amount: safeBalanceSchema,
      description: z.string(),
      reference: z.string(),
    })
    .passthrough(),
  signature: z.string().min(1),
});

export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type PayosWebhookBody = z.infer<typeof payosWebhookSchema>;
