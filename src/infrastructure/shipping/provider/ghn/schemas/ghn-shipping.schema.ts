import z from 'zod';

import { MAX_VND_AMOUNT } from '@/common/constants/money.constant';

import { SHIPPING_LIMITS } from '../constants/ghn.constant';

const money = z.number().int().nonnegative();
const date = z.string().datetime({ offset: true });
const weightSchema = z
  .number()
  .int()
  .positive()
  .max(SHIPPING_LIMITS.MAX_WEIGHT_GRAMS);
const dimensionSchema = z
  .number()
  .int()
  .positive()
  .max(SHIPPING_LIMITS.MAX_DIMENSION_CM);

export const shippingParcelSchema = z.object({
  weightGrams: weightSchema,
  lengthCm: dimensionSchema,
  widthCm: dimensionSchema,
  heightCm: dimensionSchema,
});
export const clientCodeSchema = z.string().uuid().max(50);
export const orderCodeSchema = z.string().regex(/^[A-Za-z0-9_-]{1,50}$/);
export const bookingInputSchema = z.object({
  value: money.max(SHIPPING_LIMITS.MAX_DECLARED_VALUE),
  parcel: shippingParcelSchema,
});
export const shipmentPayloadSchema = z
  .object({
    client_order_code: clientCodeSchema,
    payment_type_id: z.literal(1),
    cod_amount: money.max(SHIPPING_LIMITS.MAX_COD_AMOUNT),
    cod_failed_amount: z.literal(0),
    insurance_value: money.max(SHIPPING_LIMITS.MAX_DECLARED_VALUE),
    order_value: money.max(SHIPPING_LIMITS.MAX_DECLARED_VALUE),
    weight: weightSchema,
    length: dimensionSchema,
    width: dimensionSchema,
    height: dimensionSchema,
  })
  .passthrough();

export const createSchema = z.object({
  order_code: orderCodeSchema,
  total_fee: money.max(MAX_VND_AMOUNT),
  expected_delivery_time: date.nullish(),
});
export const detailSchema = z.object({
  order_code: orderCodeSchema,
  client_order_code: z.string().nullish(),
  shop_id: z.number().int().positive(),
  status: z.string().regex(/^[a-z_]{1,64}$/),
  updated_date: date,
  cod_amount: money.max(SHIPPING_LIMITS.MAX_COD_AMOUNT),
  payment_type_id: z.literal(1),
  is_cod_collected: z.boolean(),
  is_cod_transferred: z.boolean(),
  cod_collect_date: date.nullable(),
  cod_transfer_date: date.nullable(),
});
export const cancelSchema = z
  .array(z.object({ order_code: orderCodeSchema, result: z.boolean() }))
  .length(1);
export const printSchema = z.object({ token: z.string().min(1).max(256) });

export const previewSchema = z.object({
  code: z.literal(200),
  data: z.object({
    order_code: z.string().default(''),
    total_fee: z.number().int().nonnegative().max(MAX_VND_AMOUNT),
    expected_delivery_time: date.nullish(),
  }),
});
export const feeSchema = z.object({
  code: z.literal(200),
  data: z.object({
    total: z.number().int().nonnegative().max(MAX_VND_AMOUNT),
  }),
});

export const ghnResponseSchema = z.object({
  code: z.number(),
  data: z.unknown().optional(),
});
export const ghnCreatedShopSchema = z.object({
  shop_id: z.number().int().positive(),
});
export const ghnProvinceSchema = z.object({
  ProvinceID: z.number().int().positive(),
  ProvinceName: z.string().min(1),
});
export const ghnDistrictSchema = z.object({
  DistrictID: z.number().int().positive(),
  DistrictName: z.string().min(1),
});
export const ghnWardSchema = z.object({
  WardCode: z.string().min(1),
  WardName: z.string().min(1),
});
const ghnShopRecordSchema = z.object({
  _id: z.number().int().positive(),
  name: z.string(),
  phone: z.string(),
  address: z.string(),
  district_id: z.number().int(),
  ward_code: z.string(),
  status: z.number(),
});
export const ghnShopPageSchema = z.object({
  last_offset: z.number().int().nullable().optional(),
  shops: z
    .array(ghnShopRecordSchema)
    .nullable()
    .transform((items) => items ?? []),
});

export type GhnShopRecord = z.output<typeof ghnShopRecordSchema>;
