import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import { safeBalanceSchema } from '@/common/schemas/money.schema';
import { vndSchema } from '@/modules/cod/schemas/cod-reconciliation.schema';
import { refundCreditViewSchema } from '@/modules/dispute/schemas/refund-execution.schema';

import { SHOP_LEDGER_ENTRY_TYPE } from '../constants/payout.constant';

export type ShopLedgerEntryType =
  (typeof SHOP_LEDGER_ENTRY_TYPE)[keyof typeof SHOP_LEDGER_ENTRY_TYPE];

export const COD_HOLD_REASON = {
  DISPUTE_OPEN: 'DISPUTE_OPEN',
  DELIVERY_REVIEW: 'DELIVERY_REVIEW',
  WAITING_DISPUTE_WINDOW: 'WAITING_DISPUTE_WINDOW',
  WAITING_COD_RECEIPT: 'WAITING_COD_RECEIPT',
  WAITING_SETTLEMENT: 'WAITING_SETTLEMENT',
} as const;

export const shopFinanceViewSchema = z.object({
  shopId: z.uuid(),
  held: safeBalanceSchema,
  receivable: safeBalanceSchema,
  available: safeBalanceSchema,
  payoutLocked: safeBalanceSchema,
  paidOut: safeBalanceSchema,
  paidOutDebt: safeBalanceSchema,
  heldShortfall: safeBalanceSchema,
  reviewHeld: safeBalanceSchema,
  shippingDebit: safeBalanceSchema,
  pendingCod: z.array(
    z.object({
      orderId: z.uuid(),
      orderCode: z.string(),
      reason: z.enum(COD_HOLD_REASON),
      expectedCod: vndSchema,
      cashReceived: vndSchema,
      feeDeducted: vndSchema,
      disputeDeadlineAt: dateTimeSchema.nullable(),
    }),
  ),
  refunds: z.array(
    refundCreditViewSchema.extend({ orderCode: z.string().nullable() }),
  ),
  settlements: z.array(
    z.object({
      id: z.uuid(),
      orderId: z.uuid(),
      orderCode: z.string().nullable(),
      subtotal: vndSchema.nullable().optional(),
      platformFee: vndSchema.nullable().optional(),
      amount: vndSchema,
      createdAt: dateTimeSchema,
    }),
  ),
  entries: z.array(
    z.object({
      id: z.uuid(),
      orderId: z.uuid(),
      orderCode: z.string().nullable(),
      type: z.enum(SHOP_LEDGER_ENTRY_TYPE),
      amount: vndSchema,
      createdAt: dateTimeSchema,
    }),
  ),
  collections: z.array(z.unknown()),
});
