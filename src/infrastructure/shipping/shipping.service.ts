import { Inject, Injectable } from '@nestjs/common';

import {
  type CarrierQuoteInput,
  type CarrierQuoteResult,
  type CarrierRegistrationContext,
  type CarrierShipmentSnapshot,
  type CarrierShopCreationResult,
  type CarrierShopInput,
  type IShippingProvider,
  SHIPPING_PROVIDER,
} from './shipping.interface';

@Injectable()
export class ShippingService {
  constructor(
    @Inject(SHIPPING_PROVIDER)
    private readonly provider: IShippingProvider,
  ) {}

  buildPayload(input: CarrierQuoteInput, signal: AbortSignal) {
    return this.provider.buildPayload(input, signal);
  }

  quote(
    input: CarrierQuoteInput,
    signal: AbortSignal,
  ): Promise<CarrierQuoteResult> {
    return this.provider.quote(input, signal);
  }

  prepare(input: CarrierQuoteInput, codAmount: number, clientCode: string) {
    return this.provider.prepare(input, codAmount, clientCode);
  }

  create(payload: Readonly<Record<string, unknown>>, carrierShopId?: number) {
    return this.provider.create(payload, carrierShopId);
  }

  query(
    clientCode: string,
    carrierShopId?: number,
    cancellationWaybill?: string,
  ): Promise<CarrierShipmentSnapshot> {
    return this.provider.query(clientCode, carrierShopId, cancellationWaybill);
  }

  cancel(orderCode: string, carrierShopId?: number): Promise<boolean> {
    return this.provider.cancel(orderCode, carrierShopId);
  }

  requestReturn(orderCode: string, carrierShopId?: number): Promise<boolean> {
    return this.provider.requestReturn(orderCode, carrierShopId);
  }

  print(orderCode: string, carrierShopId?: number): Promise<{ url: string }> {
    return this.provider.print(orderCode, carrierShopId);
  }

  provinces() {
    return this.provider.provinces();
  }

  districts(provinceId: number) {
    return this.provider.districts(provinceId);
  }

  wards(districtId: number) {
    return this.provider.wards(districtId);
  }

  findOwnedShop(shopId: number) {
    return this.provider.findOwnedShop(shopId);
  }

  findMatchingShop(input: CarrierShopInput) {
    return this.provider.findMatchingShop(input);
  }

  prepareRegistration(): Promise<CarrierRegistrationContext> {
    return this.provider.prepareRegistration();
  }

  createShop(
    input: CarrierShopInput,
    context?: CarrierRegistrationContext,
  ): Promise<CarrierShopCreationResult> {
    return this.provider.createShop(input, context);
  }
}
