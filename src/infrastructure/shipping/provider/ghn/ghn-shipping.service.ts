import { Injectable, ServiceUnavailableException } from '@nestjs/common';

import { ConfigService } from '@/modules/config';

import type {
  CarrierQuoteInput,
  CarrierQuoteResult,
  CarrierRegistrationContext,
  CarrierShipmentSnapshot,
  CarrierShopCreationResult,
  CarrierShopInput,
  IShippingProvider,
} from '../../shipping.interface';
import {
  SHIPMENT_STATUS,
  SHIPPING_LIMITS,
  SHIPPING_TIMEOUT_MS,
} from './constants/ghn.constant';
import {
  bookingInputSchema,
  cancelSchema,
  clientCodeSchema,
  createSchema,
  detailSchema,
  feeSchema,
  ghnCreatedShopSchema,
  ghnDistrictSchema,
  ghnProvinceSchema,
  ghnResponseSchema,
  ghnShopPageSchema,
  type GhnShopRecord,
  ghnWardSchema,
  orderCodeSchema,
  previewSchema,
  printSchema,
  shipmentPayloadSchema,
} from './schemas/ghn-shipping.schema';

const bookingFailure = () =>
  new ServiceUnavailableException('GHN_BOOKING_UNAVAILABLE');
const iso = (value: string | null | undefined) =>
  value ? new Date(value).toISOString() : null;

function freeze<T>(value: T): T {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function matchesGhnShop(
  shop: Pick<
    GhnShopRecord,
    'name' | 'phone' | 'address' | 'district_id' | 'ward_code'
  >,
  input: CarrierShopInput,
) {
  const normalize = (value: string) =>
    value.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
  return (
    normalize(shop.name) === normalize(input.name) &&
    normalize(shop.phone) === normalize(input.phone) &&
    normalize(shop.address) === normalize(input.address) &&
    shop.district_id === input.districtId &&
    shop.ward_code === input.wardCode
  );
}

@Injectable()
export class GhnShippingService implements IShippingProvider {
  constructor(private readonly configService: ConfigService) {}

  private get ghn() {
    return this.configService.shipping.ghn;
  }

  private get apiBase() {
    return `${this.ghn.baseUrl}/shiip/public-api`;
  }

  private resolveShopId(carrierShopId?: number): number {
    if (
      !Number.isSafeInteger(carrierShopId) ||
      !carrierShopId ||
      carrierShopId <= 0
    ) {
      throw new Error('CARRIER_NOT_CONFIGURED');
    }
    return carrierShopId;
  }

  private assertBookingEnabled(carrierShopId?: number) {
    try {
      const shop = this.resolveShopId(carrierShopId);
      return { token: this.ghn.token, shop };
    } catch {
      throw bookingFailure();
    }
  }

  private buildRequestInit(
    headers: Record<string, string>,
    body: unknown,
    signal: AbortSignal,
  ): RequestInit {
    return {
      method: body === undefined ? 'GET' : 'POST',
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      redirect: 'error',
      signal,
    };
  }

  private async request(
    path: string,
    options: {
      body?: unknown;
      carrierShopId?: number;
      includeShopId?: boolean;
      timeoutMs?: number;
      signal?: AbortSignal;
      unavailableError?: string;
      rejectedError?: string;
    } = {},
  ): Promise<{ code: number; data: unknown }> {
    const headers: Record<string, string> = {
      Token: this.ghn.token,
      'Content-Type': 'application/json',
    };
    if (options.includeShopId !== false) {
      headers.ShopId = String(this.resolveShopId(options.carrierShopId));
    }
    const timeoutSignal = AbortSignal.timeout(
      options.timeoutMs ?? SHIPPING_TIMEOUT_MS.CATALOG,
    );
    const signal = options.signal
      ? AbortSignal.any([options.signal, timeoutSignal])
      : timeoutSignal;

    const rejected = options.rejectedError ?? 'CARRIER_REJECTED';
    const unavailable = options.unavailableError ?? 'CARRIER_UNAVAILABLE';
    try {
      const response = await fetch(
        `${this.apiBase}${path}`,
        this.buildRequestInit(headers, options.body, signal),
      );
      return await this.parseGhnJson(response, rejected);
    } catch (error) {
      if (error instanceof Error && error.message === rejected) throw error;
      throw new Error(unavailable);
    }
  }

  private async parseGhnJson(
    response: Response,
    rejected: string,
  ): Promise<{ code: number; data: unknown }> {
    if (!response.ok) throw new Error(rejected);
    const json: unknown = await response.json();
    const isOk =
      Boolean(json) &&
      typeof json === 'object' &&
      'code' in (json as object) &&
      (json as { code: unknown }).code === 200;
    if (!isOk) throw new Error(rejected);
    return json as { code: number; data: unknown };
  }

  async buildPayload(
    input: CarrierQuoteInput,
    _signal: AbortSignal,
  ): Promise<Record<string, unknown>> {
    this.resolveShopId(input.carrierShopId);
    if (
      !Number.isSafeInteger(input.value) ||
      input.value < 0 ||
      input.value > SHIPPING_LIMITS.MAX_DECLARED_VALUE
    ) {
      throw new Error('DECLARED_VALUE_LIMIT');
    }

    const {
      weightGrams: weight,
      lengthCm: length,
      widthCm: width,
      heightCm: height,
    } = input.parcel;

    return {
      payment_type_id: 1,
      required_note: 'KHONGCHOXEMHANG',
      cod_amount: 0,
      cod_failed_amount: 0,
      from_name: input.from.name,
      from_phone: input.from.phone,
      from_address: input.from.addressLine1,
      from_district_id: input.from.districtId,
      from_ward_code: input.from.wardCode,
      to_name: input.to.name,
      to_phone: input.to.phone,
      to_address: input.to.addressLine1,
      to_district_id: input.to.districtId,
      to_ward_code: input.to.wardCode,
      insurance_value: input.value,
      order_value: input.value,
      service_type_id: weight < 20000 ? 2 : 5,
      weight,
      length,
      width,
      height,
      content: 'Rewear combined parcel',
      items: [
        {
          name: 'Rewear combined parcel',
          quantity: 1,
          price: input.value,
          weight,
          length,
          width,
          height,
        },
      ],
    };
  }

  async quote(
    input: CarrierQuoteInput,
    signal: AbortSignal,
  ): Promise<CarrierQuoteResult> {
    const payload = await this.buildPayload(input, signal);
    let rawPreview: { code: number; data: unknown };
    try {
      rawPreview = await this.request('/v2/shipping-order/preview', {
        body: payload,
        carrierShopId: input.carrierShopId,
        signal,
      });
    } catch (error) {
      if (error instanceof Error && error.message === 'CARRIER_REJECTED') {
        return this.quoteByFee(input, payload, signal);
      }
      throw error;
    }
    const parsed = previewSchema.safeParse(rawPreview);
    if (!parsed.success) throw new Error('CARRIER_UNAVAILABLE');
    return {
      fee: parsed.data.data.total_fee,
      estimatedDeliveryAt: parsed.data.data.expected_delivery_time
        ? new Date(parsed.data.data.expected_delivery_time).toISOString()
        : null,
    };
  }

  private async quoteByFee(
    input: CarrierQuoteInput,
    payload: Record<string, unknown>,
    signal: AbortSignal,
  ): Promise<CarrierQuoteResult> {
    const parsed = feeSchema.safeParse(
      await this.request('/v2/shipping-order/fee', {
        body: {
          service_type_id: payload.service_type_id,
          from_district_id: payload.from_district_id,
          from_ward_code: payload.from_ward_code,
          to_district_id: payload.to_district_id,
          to_ward_code: payload.to_ward_code,
          weight: payload.weight,
          length: payload.length,
          width: payload.width,
          height: payload.height,
          insurance_value: payload.insurance_value,
        },
        carrierShopId: input.carrierShopId,
        signal,
      }),
    );
    if (!parsed.success) throw new Error('CARRIER_UNAVAILABLE');
    return {
      fee: parsed.data.data.total,
      estimatedDeliveryAt: null,
    };
  }

  async prepare(
    input: CarrierQuoteInput,
    codAmount: number,
    clientCode: string,
  ): Promise<Readonly<Record<string, unknown>>> {
    this.assertBookingEnabled(input.carrierShopId);
    try {
      bookingInputSchema.parse(input);
      const basics = {
        client_order_code: clientCodeSchema.parse(clientCode),
        payment_type_id: 1,
        cod_amount: codAmount,
        cod_failed_amount: 0,
        insurance_value: input.value,
        order_value: input.value,
        weight: input.parcel.weightGrams,
        length: input.parcel.lengthCm,
        width: input.parcel.widthCm,
        height: input.parcel.heightCm,
      };
      shipmentPayloadSchema.parse(basics);
      return freeze(
        shipmentPayloadSchema.parse({
          ...(await this.buildPayload(
            input,
            AbortSignal.timeout(SHIPPING_TIMEOUT_MS.BOOKING),
          )),
          ...basics,
        }),
      );
    } catch {
      throw bookingFailure();
    }
  }

  private async bookingRequest(
    path: string,
    body?: unknown,
    carrierShopId?: number,
  ): Promise<unknown> {
    this.assertBookingEnabled(carrierShopId);
    try {
      const json = await this.request(path, {
        body,
        carrierShopId,
        timeoutMs: SHIPPING_TIMEOUT_MS.BOOKING,
      });
      if (!('data' in json)) throw bookingFailure();
      return json.data;
    } catch {
      throw bookingFailure();
    }
  }

  async create(
    payload: Readonly<Record<string, unknown>>,
    carrierShopId?: number,
  ) {
    this.assertBookingEnabled(carrierShopId);
    try {
      const body = shipmentPayloadSchema.parse(payload);
      const result = createSchema.parse(
        await this.bookingRequest(
          '/v2/shipping-order/create',
          body,
          carrierShopId,
        ),
      );
      return {
        orderCode: result.order_code,
        fee: result.total_fee,
        estimatedDeliveryAt: iso(result.expected_delivery_time),
      };
    } catch {
      throw bookingFailure();
    }
  }

  async query(
    clientCode: string,
    carrierShopId?: number,
    cancellationWaybill?: string,
  ): Promise<CarrierShipmentSnapshot> {
    const { shop } = this.assertBookingEnabled(carrierShopId);
    try {
      clientCodeSchema.parse(clientCode);
      const path = cancellationWaybill
        ? '/v2/shipping-order/detail?order_code=' +
          encodeURIComponent(orderCodeSchema.parse(cancellationWaybill))
        : '/v2/shipping-order/detail-by-client-code?client_order_code=' +
          encodeURIComponent(clientCode);
      const row = detailSchema.parse(
        await this.bookingRequest(path, undefined, carrierShopId),
      );
      // GHN can stop returning the original client reference after a cancellation.
      const cancelledByWaybill =
        cancellationWaybill === row.order_code &&
        row.status === SHIPMENT_STATUS.CANCEL;
      if (
        row.shop_id !== shop ||
        (cancellationWaybill && row.order_code !== cancellationWaybill) ||
        (!cancelledByWaybill && row.client_order_code !== clientCode)
      ) {
        throw bookingFailure();
      }
      return {
        orderCode: row.order_code,
        clientCode,
        shopId: row.shop_id,
        status: row.status,
        updatedAt: iso(row.updated_date)!,
        codAmount: row.cod_amount,
        paymentType: row.payment_type_id,
        codCollected: row.is_cod_collected,
        codTransferred: row.is_cod_transferred,
        collectedAt: iso(row.cod_collect_date),
        transferredAt: iso(row.cod_transfer_date),
      };
    } catch {
      throw bookingFailure();
    }
  }

  async cancel(orderCode: string, carrierShopId?: number): Promise<boolean> {
    this.assertBookingEnabled(carrierShopId);
    try {
      orderCodeSchema.parse(orderCode);
      const rows = cancelSchema.parse(
        await this.bookingRequest(
          '/v2/switch-status/cancel',
          { order_codes: [orderCode] },
          carrierShopId,
        ),
      );
      if (rows[0].order_code !== orderCode) throw bookingFailure();
      return rows[0].result;
    } catch {
      throw bookingFailure();
    }
  }

  /** Acknowledges a return request; physical return requires a later snapshot. */
  async requestReturn(
    orderCode: string,
    carrierShopId?: number,
  ): Promise<boolean> {
    this.assertBookingEnabled(carrierShopId);
    try {
      orderCodeSchema.parse(orderCode);
      const rows = cancelSchema.parse(
        await this.bookingRequest(
          '/v2/switch-status/return',
          { order_codes: [orderCode] },
          carrierShopId,
        ),
      );
      if (rows[0].order_code !== orderCode) throw bookingFailure();
      return rows[0].result;
    } catch {
      throw bookingFailure();
    }
  }

  async print(
    orderCode: string,
    carrierShopId?: number,
  ): Promise<{ url: string }> {
    this.assertBookingEnabled(carrierShopId);
    try {
      orderCodeSchema.parse(orderCode);
      const row = printSchema.parse(
        await this.bookingRequest(
          '/v2/a5/gen-token',
          { order_codes: [orderCode] },
          carrierShopId,
        ),
      );
      return {
        url: `${this.ghn.baseUrl}/a5/public-api/printA5?token=${encodeURIComponent(row.token)}`,
      };
    } catch {
      throw bookingFailure();
    }
  }

  private async catalog(path: string): Promise<unknown> {
    try {
      const json = await this.request(path, {
        includeShopId: false,
        timeoutMs: SHIPPING_TIMEOUT_MS.BOOKING,
        rejectedError: 'GHN_CATALOG_UNAVAILABLE',
        unavailableError: 'GHN_CATALOG_UNAVAILABLE',
      });
      return json.data;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'CARRIER_NOT_CONFIGURED'
      ) {
        throw new Error('GHN_NOT_CONFIGURED');
      }
      throw error;
    }
  }

  async provinces() {
    const items = ghnProvinceSchema
      .array()
      .parse(await this.catalog('/master-data/province'));
    return items.map((item) => ({
      id: item.ProvinceID,
      name: item.ProvinceName,
    }));
  }

  async districts(provinceId: number) {
    const items = ghnDistrictSchema
      .array()
      .nullable()
      .transform((rows) => rows ?? [])
      .parse(
        await this.catalog(
          `/master-data/district?province_id=${encodeURIComponent(provinceId)}`,
        ),
      );
    return items.map((item) => ({
      id: item.DistrictID,
      name: item.DistrictName,
    }));
  }

  async wards(districtId: number) {
    const items = ghnWardSchema
      .array()
      .nullable()
      .transform((rows) => rows ?? [])
      .parse(
        await this.catalog(
          `/master-data/ward?district_id=${encodeURIComponent(districtId)}`,
        ),
      );
    return items.map((item) => ({ id: item.WardCode, name: item.WardName }));
  }

  async findOwnedShop(shopId: number) {
    return this.findShop((shop) => shop._id === shopId);
  }

  async findMatchingShop(input: CarrierShopInput) {
    return this.findShop((shop) => matchesGhnShop(shop, input), true);
  }

  private async findShop(
    matches: (shop: GhnShopRecord) => boolean,
    requireCompleteListing = false,
  ) {
    let offset = 0;
    for (let page = 0; page < 50; page++) {
      const result = ghnShopPageSchema.parse(
        await this.catalog(`/v2/shop/all?offset=${offset}&limit=100`),
      );
      const match = result.shops.find(matches);
      if (match) {
        return {
          shopId: match._id,
          name: match.name,
          phone: match.phone,
          address: match.address,
          districtId: match.district_id,
          wardCode: match.ward_code,
          active: match.status === 1,
        };
      }
      if (requireCompleteListing) {
        const next = result.last_offset;
        if (next === 0 || next === null) return null;
        if (next === undefined || next <= offset)
          throw new Error('GHN_SHOP_LIST_INCOMPLETE');
        offset = next;
        continue;
      }
      if (
        !result.shops.length ||
        !result.last_offset ||
        result.last_offset <= offset
      )
        return null;
      offset = result.last_offset;
    }
    throw new Error('GHN_SHOP_LIST_INCOMPLETE');
  }

  async prepareRegistration(): Promise<CarrierRegistrationContext> {
    const shop = await this.findShop((item) => item.status === 1);
    if (!shop) throw new Error('GHN_NO_ACTIVE_REGISTRATION_SHOP');
    return { token: this.ghn.token, shopId: shop.shopId };
  }

  async createShop(
    input: CarrierShopInput,
    context?: CarrierRegistrationContext,
  ): Promise<CarrierShopCreationResult> {
    const registration = context ?? (await this.prepareRegistration());
    try {
      const response = await fetch(`${this.apiBase}/v2/shop/register`, {
        method: 'POST',
        headers: {
          Token: registration.token,
          ShopId: String(registration.shopId),
          'Content-Type': 'application/json',
        },
        redirect: 'error',
        signal: AbortSignal.timeout(SHIPPING_TIMEOUT_MS.BOOKING),
        body: JSON.stringify({
          name: input.name,
          phone: input.phone,
          address: input.address,
          district_id: input.districtId,
          ward_code: input.wardCode,
        }),
      });
      const parsed = ghnResponseSchema.safeParse(await response.json());
      if (response.ok && parsed.success && parsed.data.code === 200) {
        const result = ghnCreatedShopSchema.safeParse(parsed.data.data);
        if (result.success)
          return { status: 'CREATED', shopId: result.data.shop_id };
      }
      return { status: 'UNKNOWN' };
    } catch {
      return { status: 'UNKNOWN' };
    }
  }
}
