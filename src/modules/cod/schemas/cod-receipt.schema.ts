import z from 'zod';

import { dateTimeSchema } from '@/common/schemas/date-time.schema';
import { vndAmountSchema } from '@/common/schemas/money.schema';
import { trimmedTextSchema } from '@/common/schemas/request.schema';

export const recordCodReceiptSchema = z.strictObject({
  cashAmount: vndAmountSchema.min(1),
  feeDeducted: vndAmountSchema,
  bankReference: trimmedTextSchema.min(1).max(200).toUpperCase(),
  evidence: trimmedTextSchema.min(1).max(2000),
  evidenceMediaId: z.uuid().optional(),
});
export type RecordCodReceiptInput = z.output<typeof recordCodReceiptSchema>;

export const codReceiptSummarySchema = z.object({
  orderId: z.uuid(),
  orderCode: z.string(),
  shopName: z.string().optional(),
  trackingCode: z.string().nullable().optional(),
  deliveredAt: dateTimeSchema.nullable().optional(),
  expectedAmount: vndAmountSchema,
  cashReceived: vndAmountSchema,
  feeDeducted: vndAmountSchema,
});

export const codReceiptQueueSchema = z.object({
  items: z.array(codReceiptSummarySchema),
  nextOffset: z.number().int().nonnegative().nullable(),
});

const codReceiptHistoryEntrySchema = z.object({
  id: z.uuid(),
  orderId: z.uuid(),
  orderCode: z.string(),
  cashAmount: vndAmountSchema.min(1),
  feeDeducted: vndAmountSchema,
  bankReference: z.string(),
  evidence: z.string(),
  hasEvidenceImage: z.boolean(),
  recordedAt: dateTimeSchema,
  actorId: z.uuid(),
  actorName: z.string().nullable(),
});

export type CodReceiptHistoryEntry = z.output<
  typeof codReceiptHistoryEntrySchema
>;

export const codReceiptHistorySchema = codReceiptQueueSchema.extend({
  items: z.array(codReceiptHistoryEntrySchema),
});

export const codReceiptEvidenceDownloadSchema = z.object({ url: z.url() });

export const codReceiptListInputSchema = z.strictObject({
  offset: z.coerce.number().int().nonnegative().default(0),
});
export type CodReceiptListInput = z.output<typeof codReceiptListInputSchema>;
