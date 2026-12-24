import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import { trimmedTextSchema } from '@/common/schemas/request.schema';

import {
  ORDER_CANCEL_STATE,
  ORDER_CANCELLATION_REASON,
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_STATUS,
} from '../constants/order.constant';

export type OrderState = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS];
export type OrderEventAction =
  (typeof ORDER_EVENT_ACTION)[keyof typeof ORDER_EVENT_ACTION];
export type OrderCancellationReason =
  (typeof ORDER_CANCELLATION_REASON)[keyof typeof ORDER_CANCELLATION_REASON];
export type OrderCancelState =
  (typeof ORDER_CANCEL_STATE)[keyof typeof ORDER_CANCEL_STATE];
export type OrderPaymentMethod =
  (typeof ORDER_PAYMENT_METHOD)[keyof typeof ORDER_PAYMENT_METHOD];

export const orderListInputSchema = z.strictObject({
  status: z.enum(ORDER_STATUS).optional(),
  search: trimmedTextSchema.min(1).max(60).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).max(100000).optional(),
});
export type OrderListInput = z.infer<typeof orderListInputSchema>;

export const revenueAnalyticsQuerySchema = z.strictObject({
  days: z.coerce.number().int().min(7).max(90).default(30),
});
export type RevenueAnalyticsQuery = z.infer<typeof revenueAnalyticsQuerySchema>;

export const revenueAnalyticsSchema = z.object({
  days: z.number().int(),
  summary: z.object({
    grossMerchandiseValue: z.number().int().nonnegative(),
    platformFee: z.number().int().nonnegative(),
    netSellerRevenue: z.number().int().nonnegative(),
    totalOrders: z.number().int().nonnegative(),
    completedOrders: z.number().int().nonnegative(),
    cancelledOrders: z.number().int().nonnegative(),
    disputedOrders: z.number().int().nonnegative(),
  }),
  daily: z.array(
    z.object({
      date: z.string(),
      gmv: z.number().int().nonnegative(),
      platformFee: z.number().int().nonnegative(),
      netRevenue: z.number().int().nonnegative(),
      orders: z.number().int().nonnegative(),
    }),
  ),
  byPaymentMethod: z.array(
    z.object({
      method: z.string(),
      orders: z.number().int().nonnegative(),
      gmv: z.number().int().nonnegative(),
    }),
  ),
  byStatus: z.array(
    z.object({
      status: z.string(),
      orders: z.number().int().nonnegative(),
    }),
  ),
});

export const rejectOrderSchema = z.strictObject({
  reason: trimmedTextSchema.min(1).max(1000),
});
export type RejectOrderInput = z.infer<typeof rejectOrderSchema>;

export const acceptOrderSchema = z.strictObject({});

export const cancelOrderSchema = z.strictObject({
  reason: trimmedTextSchema.min(1).max(500).optional(),
});
export type CancelOrderInput = z.infer<typeof cancelOrderSchema>;

export const orderSchema = z.object({
  coinDiscount: z.number().int().nonnegative().default(0),
  id: z.uuid(),
  orderCode: z.string().regex(/^RW-[0-9A-F]{10}$/),
  trackingCode: z.string().nullable().optional(),
  deliveryEvidence: z.string().nullable().optional(),
  paymentId: z.uuid().nullable(),
  walletDebitId: z.uuid().nullable(),
  paymentMethod: z.enum(ORDER_PAYMENT_METHOD),
  checkoutId: z.uuid().nullable(),
  handoverBy: dateTimeSchema.nullable(),
  handoverReviewRequired: z.boolean(),
  deliveryObservedAt: dateTimeSchema.nullable(),
  receiptConfirmedAt: dateTimeSchema.nullable(),
  disputeDeadlineAt: dateTimeSchema.nullable(),
  carrierReturnedAt: dateTimeSchema.nullable(),
  cancelState: z.enum(ORDER_CANCEL_STATE).nullable(),
  shopId: z.uuid(),
  shopName: z.string(),
  shopLogoUrl: z.string().nullable().optional(),
  status: z.enum(ORDER_STATUS),
  subtotal: z.number().int(),
  shippingFee: z.number().int(),
  total: z.number().int(),
  commissionBasisPoints: z.number().int().nonnegative().optional(),
  sellerConfirmBy: dateTimeSchema,
  updatedAt: dateTimeSchema,
  cancelledAt: dateTimeSchema.nullable(),
  cancellationReason: z.enum(ORDER_CANCELLATION_REASON).nullable(),
  cancellationNote: z.string().nullable(),
  address: z.record(z.string(), z.unknown()),
  items: z.array(z.record(z.string(), z.unknown())),
  walletRefund: z
    .object({
      id: z.uuid(),
      amount: z.number().int().positive(),
      creditedAt: dateTimeSchema,
    })
    .nullable()
    .optional(),
  events: z
    .array(
      z.object({
        id: z.uuid(),
        action: z.enum(ORDER_EVENT_ACTION),
        actorId: z.uuid().nullable(),
        reason: z.string().nullable(),
        createdAt: dateTimeSchema,
      }),
    )
    .optional(),
});
export const orderListSchema = z.array(orderSchema);

const CANCELLATION_REASON_BY_ACTION: Record<string, OrderCancellationReason> = {
  [ORDER_EVENT_ACTION.BUYER_CANCELLED]:
    ORDER_CANCELLATION_REASON.BUYER_CANCELLED,
  [ORDER_EVENT_ACTION.CANCEL_APPROVED]:
    ORDER_CANCELLATION_REASON.BUYER_CANCEL_APPROVED,
  [ORDER_EVENT_ACTION.REJECTED]: ORDER_CANCELLATION_REASON.SELLER_REJECTED,
  [ORDER_EVENT_ACTION.EXPIRED]:
    ORDER_CANCELLATION_REASON.SELLER_CONFIRM_TIMEOUT,
  [ORDER_EVENT_ACTION.RETURN_INSPECTED]:
    ORDER_CANCELLATION_REASON.CARRIER_RETURNED,
};

export const HYDRATE_ORDER_EVENT_ACTIONS = [
  ORDER_EVENT_ACTION.RECEIPT_CONFIRMED,
  ...Object.keys(CANCELLATION_REASON_BY_ACTION),
] as const;

export type OrderEventDerivedFields = {
  cancelledAt: Date | null;
  cancellationReason: OrderCancellationReason | null;
  cancellationNote: string | null;
  receiptConfirmedAt: Date | null;
};

export function deriveOrderEventFields(
  events: readonly { action: string; reason: string | null; createdAt: Date }[],
): OrderEventDerivedFields {
  let cancelledAt: Date | null = null;
  let cancellationReason: OrderCancellationReason | null = null;
  let cancellationNote: string | null = null;
  let receiptConfirmedAt: Date | null = null;

  for (const event of events) {
    if (
      event.action === ORDER_EVENT_ACTION.RECEIPT_CONFIRMED &&
      !receiptConfirmedAt
    ) {
      receiptConfirmedAt = event.createdAt;
    }
    const mappedReason = CANCELLATION_REASON_BY_ACTION[event.action];
    if (mappedReason && !cancelledAt) {
      cancelledAt = event.createdAt;
      cancellationReason = mappedReason;
      cancellationNote = event.reason ?? null;
    }
  }

  return {
    cancelledAt,
    cancellationReason,
    cancellationNote,
    receiptConfirmedAt,
  };
}

export function toOrderResponse<
  TOrder extends object,
  TExtra extends object = Record<string, never>,
>(
  order: TOrder,
  events: readonly { action: string; reason: string | null; createdAt: Date }[],
  extra?: TExtra,
) {
  return {
    ...order,
    ...deriveOrderEventFields(events),
    ...extra,
  };
}
