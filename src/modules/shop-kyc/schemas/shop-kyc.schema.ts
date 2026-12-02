import z from 'zod';

import { paginatedSchema } from '@/common/pagination';
import { dateTimeSchema } from '@/common/schemas/date-time.schema';

import {
  IDENTITY_DOCUMENT_SLOT,
  SHOP_KYC_ACTION,
} from '../constants/shop-kyc.constant';

export const applicantIdentitySchema = z.strictObject({
  documentNumber: z
    .string()
    .trim()
    .regex(/^\d{12}$/),
});

export const kycSubmitSchema = z.strictObject({
  identity: applicantIdentitySchema,
  bankAccountId: z.uuid(),
});

export const kycDecisionSchema = z.strictObject({
  outcome: z.enum([SHOP_KYC_ACTION.APPROVED, SHOP_KYC_ACTION.REJECTED]),
  reason: z.string().trim().min(3).max(2000),
});

export const kycUploadSchema = z.strictObject({
  slot: z.enum([IDENTITY_DOCUMENT_SLOT.FRONT, IDENTITY_DOCUMENT_SLOT.BACK]),
  mediaId: z.uuid(),
});

export const kycSummarySchema = z.object({
  id: z.uuid(),
  shopId: z.uuid(),
  submittedAt: dateTimeSchema.nullable(),
  reviewedAt: dateTimeSchema.nullable(),
  reason: z.string().nullable(),
  createdAt: dateTimeSchema,
  updatedAt: dateTimeSchema,
});

export const kycDocumentViewSchema = z.object({
  id: z.uuid(),
  slot: z.enum([IDENTITY_DOCUMENT_SLOT.FRONT, IDENTITY_DOCUMENT_SLOT.BACK]),
  mimeType: z.string(),
  sizeBytes: z.number().int().positive(),
});

export const kycViewSchema = kycSummarySchema.extend({
  identity: applicantIdentitySchema.nullable(),
  documents: z.array(kycDocumentViewSchema),
});

export const adminKycViewSchema = kycViewSchema.extend({
  applicantId: z.uuid(),
  reviewedById: z.uuid().nullable(),
});

export const kycPageSchema = paginatedSchema(kycSummarySchema);

export const kycDownloadViewSchema = z.object({
  url: z.url(),
  headers: z.record(z.string(), z.string()),
  expiresAt: dateTimeSchema,
});

export type IdentityDocumentSlot = z.infer<typeof kycUploadSchema>['slot'];
export type ApplicantIdentity = z.infer<typeof applicantIdentitySchema>;
export type KycSubmitInput = z.input<typeof kycSubmitSchema>;
export type KycDecisionInput = z.input<typeof kycDecisionSchema>;
export type KycUploadInput = z.input<typeof kycUploadSchema>;
