import z from 'zod';

import {
  MAX_VND_AMOUNT,
  MONEY_CURRENCY,
} from '@/common/constants/money.constant';
import { dateTimeSchema } from '@/common/schemas';
import {
  safeBalanceSchema,
  vndAmountSchema,
} from '@/common/schemas/money.schema';
import { refundCreditViewSchema } from '@/modules/dispute/schemas/refund-execution.schema';

import { WALLET_CREDIT_REASON } from '../constants/wallet.constant';

export type WalletCreditReason =
  (typeof WALLET_CREDIT_REASON)[keyof typeof WALLET_CREDIT_REASON];

export const walletBalanceSchema = safeBalanceSchema;

export const orderRefundSchema = z
  .object({
    subtotal: vndAmountSchema,
    shippingFee: vndAmountSchema,
    total: vndAmountSchema,
    coinDiscount: vndAmountSchema.default(0),
  })
  .refine(
    (order) =>
      order.total + order.coinDiscount === order.subtotal + order.shippingFee &&
      order.coinDiscount <= Math.ceil(order.subtotal / 10) &&
      vndAmountSchema.safeParse(order.subtotal + order.shippingFee).success,
    {
      path: ['total'],
      message: 'Order cash and coins must match gross goods plus shipping',
    },
  );

export const walletQuerySchema = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).max(100000).optional(),
});
export type WalletQueryInput = z.infer<typeof walletQuerySchema>;

export const walletViewSchema = z.object({
  balance: walletBalanceSchema,
  disputeRefunds: z.array(refundCreditViewSchema),
  currency: z.literal(MONEY_CURRENCY.VND),
  credits: z.array(
    z.object({
      id: z.uuid(),
      orderId: z.uuid().nullable(),
      paymentId: z.uuid().nullable().optional(),
      amount: vndAmountSchema.positive(),
      coinAmount: vndAmountSchema,
      reason: z.enum(WALLET_CREDIT_REASON),
      createdAt: dateTimeSchema,
    }),
  ),
  debits: z.array(
    z.object({
      id: z.uuid(),
      checkoutId: z.uuid().nullable(),
      orderIds: z.array(z.uuid()),
      amount: vndAmountSchema.positive(),
      createdAt: dateTimeSchema,
    }),
  ),
  orderCodes: z.record(z.string(), z.string()).optional(),
});

export const walletCheckoutInputSchema = z.strictObject({
  expectedTotal: z.number().int().positive().max(MAX_VND_AMOUNT),
});
export type WalletCheckoutInput = z.infer<typeof walletCheckoutInputSchema>;

export const walletCheckoutViewSchema = z.object({
  id: z.uuid(),
  checkoutId: z.uuid(),
  amount: z.number().int().positive(),
  paidAt: dateTimeSchema,
});
