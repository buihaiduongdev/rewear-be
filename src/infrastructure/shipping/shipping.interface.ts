export const SHIPPING_PROVIDER = Symbol('SHIPPING_PROVIDER');

export type CarrierShipmentSnapshot = {
  orderCode: string;
  clientCode: string;
  shopId: number;
  status: string;
  updatedAt: string;
  codAmount: number;
  paymentType: 1;
  codCollected: boolean;
  codTransferred: boolean;
  collectedAt: string | null;
  transferredAt: string | null;
};

type CarrierAddress = {
  name: string;
  phone: string;
  addressLine1: string;
  countryCode: string;
  provinceId: number;
  provinceName: string;
  districtId: number;
  districtName: string;
  wardCode: string;
  wardName: string;
};

export type CarrierQuoteInput = {
  carrierShopId?: number;
  from: CarrierAddress;
  to: CarrierAddress;
  parcel: {
    weightGrams: number;
    lengthCm: number;
    widthCm: number;
    heightCm: number;
  };
  value: number;
};

export type CarrierQuoteResult = {
  fee: number;
  estimatedDeliveryAt: string | null;
};

export type CarrierShopInput = {
  name: string;
  phone: string;
  address: string;
  districtId: number;
  wardCode: string;
};

type CarrierShopInfo = {
  shopId: number;
  name: string;
  phone: string;
  address: string;
  districtId: number;
  wardCode: string;
  active: boolean;
};

/** Only a validated carrier response proves creation. Unknown results must not be retried blindly. */
export type CarrierShopCreationResult =
  { status: 'CREATED'; shopId: number } | { status: 'UNKNOWN' };

export type CarrierRegistrationContext = { token: string; shopId: number };

export interface IShippingProvider {
  buildPayload(
    input: CarrierQuoteInput,
    signal: AbortSignal,
  ): Promise<Record<string, unknown>>;
  quote(
    input: CarrierQuoteInput,
    signal: AbortSignal,
  ): Promise<CarrierQuoteResult>;
  prepare(
    input: CarrierQuoteInput,
    codAmount: number,
    clientCode: string,
  ): Promise<Readonly<Record<string, unknown>>>;
  create(
    payload: Readonly<Record<string, unknown>>,
    carrierShopId?: number,
  ): Promise<{
    orderCode: string;
    fee: number;
    estimatedDeliveryAt: string | null;
  }>;
  query(
    clientCode: string,
    carrierShopId?: number,
    cancellationWaybill?: string,
  ): Promise<CarrierShipmentSnapshot>;
  cancel(orderCode: string, carrierShopId?: number): Promise<boolean>;
  requestReturn(orderCode: string, carrierShopId?: number): Promise<boolean>;
  print(orderCode: string, carrierShopId?: number): Promise<{ url: string }>;
  provinces(): Promise<{ id: number; name: string }[]>;
  districts(provinceId: number): Promise<{ id: number; name: string }[]>;
  wards(districtId: number): Promise<{ id: string; name: string }[]>;
  findOwnedShop(shopId: number): Promise<CarrierShopInfo | null>;
  findMatchingShop(input: CarrierShopInput): Promise<CarrierShopInfo | null>;
  prepareRegistration(): Promise<CarrierRegistrationContext>;
  createShop(
    input: CarrierShopInput,
    context?: CarrierRegistrationContext,
  ): Promise<CarrierShopCreationResult>;
}
