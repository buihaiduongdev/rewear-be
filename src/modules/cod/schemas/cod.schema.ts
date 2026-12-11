import z from 'zod';

import { vndAmountSchema } from '@/common/schemas/money.schema';
import { trimmedTextSchema } from '@/common/schemas/request.schema';

import {
  COD_CANCELLATION_REASON,
  COD_FAULT_PARTY,
  COD_MAX_ORDER_TOTAL,
} from '../constants/cod.constant';

export const placeCodSchema = z.strictObject({
  expectedTotal: vndAmountSchema,
});
export type PlaceCodInput = z.infer<typeof placeCodSchema>;

export const codOrderTotalSchema = vndAmountSchema.max(COD_MAX_ORDER_TOTAL);

export const cancelCodSchema = z.strictObject({
  reason: z.literal(COD_CANCELLATION_REASON.CHANGE_OF_MIND),
});
export type CancelCodInput = z.infer<typeof cancelCodSchema>;

export const resolveCodReturnSchema = z.strictObject({
  fault: z.enum(COD_FAULT_PARTY),
  sellable: z.boolean().default(true),
  reason: trimmedTextSchema.min(1).max(1000),
});
export type ResolveCodReturnInput = z.infer<typeof resolveCodReturnSchema>;
