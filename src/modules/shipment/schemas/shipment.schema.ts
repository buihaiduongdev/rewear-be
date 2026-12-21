import z from 'zod';

import { dateTimeSchema } from '@/common/schemas';
import { trimmedTextSchema } from '@/common/schemas/request.schema';
import {
  aggregateParcel,
  type ResolvedShippingPackage,
} from '@/common/schemas/shipping-package.schema';
import type { CarrierQuoteInput } from '@/infrastructure/shipping';
import { SHIPPING_LIMITS } from '@/infrastructure/shipping/provider/ghn/constants/ghn.constant';
import { shippingParcelSchema } from '@/infrastructure/shipping/provider/ghn/schemas/ghn-shipping.schema';

import { SHIPMENT_STATE } from '../constants/shipment.constant';
import type { PickupLocation } from '../entities/pickup-location.entity';
import type { Shipment } from '../entities/shipment.entity';

export type ShipmentState =
  (typeof SHIPMENT_STATE)[keyof typeof SHIPMENT_STATE];

export const shipmentCreateSchema = z.strictObject({
  parcel: shippingParcelSchema.strict().optional(),
});
export type ShipmentCreateInput = z.infer<typeof shipmentCreateSchema>;

export const ghnWebhookSchema = z.object({
  OrderCode: trimmedTextSchema.min(1).max(50),
  ClientOrderCode: z.uuid().optional(),
  Status: trimmedTextSchema.min(1).max(64),
  Evidence: trimmedTextSchema.min(1).max(2000).optional(),
});
export type GhnWebhookInput = z.infer<typeof ghnWebhookSchema>;

export const ghnSimulateBookSchema = z.strictObject({
  orderCode: trimmedTextSchema.min(1).max(30),
});
export type GhnSimulateBookInput = z.infer<typeof ghnSimulateBookSchema>;

export const ghnSimulateBookResultSchema = z.object({
  orderCode: z.string(),
  trackingCode: z.string(),
  alreadyBooked: z.boolean(),
});

export const ghnSimulateSettleResultSchema = z.object({
  orderCode: z.string(),
  settledAmount: z.number().int().nonnegative(),
  alreadySettled: z.boolean(),
});

export const shipmentViewSchema = z.object({
  id: z.uuid(),
  orderId: z.uuid(),
  state: z.enum(SHIPMENT_STATE),
  orderCode: z.string().nullable(),
  simulated: z.boolean(),
  codAmount: z.number().int().nonnegative(),
  carrierFee: z.number().int().nullable(),
  providerStatus: z.string().nullable(),
  providerUpdatedAt: dateTimeSchema.nullable(),
  pickedObservedAt: dateTimeSchema.nullable(),
  codCollectedAt: dateTimeSchema.nullable(),
  carrierTransferredAt: dateTimeSchema.nullable(),
  reviewReason: z.string().nullable(),
  cancelRequestedAt: dateTimeSchema.nullable(),
  returnRequestedAt: dateTimeSchema.nullable(),
  parcel: shipmentCreateSchema.shape.parcel.unwrap(),
  quotedParcel: shipmentCreateSchema.shape.parcel.unwrap(),
});

export const labelViewSchema = z.object({ url: z.url() });

export type CarrierQuoteReason =
  | 'PACKAGE_REQUIRED'
  | 'PARCEL_LIMIT_EXCEEDED'
  | 'PICKUP_REQUIRED'
  | 'DECLARED_VALUE_LIMIT';

export type CarrierQuoteOrderSource = {
  items: Array<{ shippingPackage?: ResolvedShippingPackage | null }>;
  address: {
    recipientName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string | null;
    countryCode: string;
    provinceId: number;
    provinceName: string;
    districtId: number;
    districtName: string;
    wardCode: string;
    wardName: string;
  };
  subtotal: number;
};

export function buildCarrierQuoteInput(
  order: CarrierQuoteOrderSource,
  pickup?: PickupLocation | null,
): {
  input: CarrierQuoteInput | null;
  parcel: ResolvedShippingPackage | null;
  reason: CarrierQuoteReason | null;
} {
  let parcel: ResolvedShippingPackage | null = null;
  let reason: CarrierQuoteReason | null = null;
  try {
    parcel = aggregateParcel(
      order.items.map((item) => item.shippingPackage ?? null),
    );
  } catch (error) {
    reason =
      error instanceof Error && error.message === 'PARCEL_LIMIT_EXCEEDED'
        ? 'PARCEL_LIMIT_EXCEEDED'
        : 'PACKAGE_REQUIRED';
  }
  if (
    !reason &&
    (!pickup || pickup.ghnSyncStatus !== 'CONNECTED' || !pickup.ghnShopId)
  ) {
    reason = 'PICKUP_REQUIRED';
  }
  if (!reason && order.subtotal > SHIPPING_LIMITS.MAX_DECLARED_VALUE) {
    reason = 'DECLARED_VALUE_LIMIT';
  }
  const input: CarrierQuoteInput | null =
    pickup && parcel
      ? {
          carrierShopId: pickup.ghnShopId ?? undefined,
          from: {
            name: pickup.contactName,
            phone: pickup.phone,
            addressLine1: pickup.addressLine1,
            countryCode: pickup.countryCode,
            provinceId: pickup.provinceId,
            provinceName: pickup.provinceName,
            districtId: pickup.districtId,
            districtName: pickup.districtName,
            wardCode: pickup.wardCode,
            wardName: pickup.wardName,
          },
          to: {
            name: order.address.recipientName,
            phone: order.address.phone,
            addressLine1: [
              order.address.addressLine1,
              order.address.addressLine2,
            ]
              .filter(Boolean)
              .join(', '),
            countryCode: order.address.countryCode,
            provinceId: order.address.provinceId,
            provinceName: order.address.provinceName,
            districtId: order.address.districtId,
            districtName: order.address.districtName,
            wardCode: order.address.wardCode,
            wardName: order.address.wardName,
          },
          parcel,
          value: order.subtotal,
        }
      : null;

  return { input, parcel, reason };
}

export function toShipmentResponse(row: Shipment) {
  return {
    ...row,
    simulated: row.payload.simulated === true,
    parcel: row.input.parcel,
    payload: undefined,
    input: undefined,
  };
}
