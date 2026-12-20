import type { CarrierQuoteInput } from '@/infrastructure/shipping';
import { GhnShippingService } from '@/infrastructure/shipping/provider/ghn/ghn-shipping.service';
import type { ConfigService } from '@/modules/config';

const configService = {
  shipping: {
    ghn: {
      baseUrl: 'https://dev-online-gateway.ghn.vn',
      token: 'unit-test-token',
    },
  },
} as ConfigService;

const source = {
  name: 'Sender',
  phone: '0912345678',
  addressLine1: '45 Test Street',
  countryCode: 'VN',
  provinceId: 202,
  provinceName: 'Hồ Chí Minh',
  districtId: 1442,
  districtName: 'Quận 1',
  wardCode: '20101',
  wardName: 'Phường Bến Nghé',
};
const input: CarrierQuoteInput = {
  from: source,
  to: {
    ...source,
    name: 'Receiver',
    provinceId: 201,
    provinceName: 'Hà Nội',
    districtId: 1489,
    districtName: 'Quận Hoàn Kiếm',
    wardCode: '1A0206',
    wardName: 'Phường Hàng Bài',
  },
  parcel: { weightGrams: 800, lengthCm: 30, widthCm: 20, heightCm: 25 },
  value: 500000,
  carrierShopId: 123,
};
let requests: Array<{ url: string; body: Record<string, unknown> }>;
let badFee = false;

beforeEach(() => {
  requests = [];
  badFee = false;
  jest.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    const path = String(url);
    const body = JSON.parse(String(options?.body ?? '{}'));
    requests.push({ url: path, body });
    const data = {
      order_code: '',
      total_fee: badFee ? -1 : 20900,
      expected_delivery_time: '2026-11-01T16:59:59Z',
    };
    return new Response(JSON.stringify({ code: 200, data }), { status: 200 });
  });
});
afterEach(() => {
  jest.restoreAllMocks();
});

describe('GHN staging preview boundary', () => {
  it('quotes using the connected seller warehouse', async () => {
    await expect(
      new GhnShippingService(configService).quote(
        { ...input, carrierShopId: 456 },
        AbortSignal.timeout(2000),
      ),
    ).resolves.toMatchObject({ fee: 20900 });
    const options = (globalThis.fetch as jest.Mock).mock.calls[0][1];
    expect(options.headers).toMatchObject({ ShopId: '456' });
  });
  it('quotes one parcel using district and ward codes directly without creating an order', async () => {
    expect(
      await new GhnShippingService(configService).quote(
        input,
        AbortSignal.timeout(2000),
      ),
    ).toEqual({ fee: 20900, estimatedDeliveryAt: '2026-11-01T16:59:59.000Z' });
    const sent = requests.find((r) => r.url.endsWith('/preview'))!;
    expect(sent.url).toBe(
      'https://dev-online-gateway.ghn.vn/shiip/public-api/v2/shipping-order/preview',
    );
    expect(sent.body).toMatchObject({
      payment_type_id: 1,
      cod_amount: 0,
      cod_failed_amount: 0,
      from_district_id: 1442,
      from_ward_code: '20101',
      to_district_id: 1489,
      to_ward_code: '1A0206',
      weight: 800,
      height: 25,
      insurance_value: 500000,
    });
    expect(sent.body.items).toEqual([
      {
        name: 'Rewear combined parcel',
        quantity: 1,
        price: 500000,
        weight: 800,
        length: 30,
        width: 20,
        height: 25,
      },
    ]);
    expect(requests.some((r) => r.url.endsWith('/create'))).toBe(false);
  });

  it('rejects malformed provider fees rather than inventing a free delivery', async () => {
    badFee = true;
    await expect(
      new GhnShippingService(configService).quote(
        input,
        AbortSignal.timeout(2000),
      ),
    ).rejects.toThrow('CARRIER_UNAVAILABLE');
  });

  it('falls back to /v2/shipping-order/fee when /preview is rejected by GHN', async () => {
    (globalThis.fetch as jest.Mock).mockImplementationOnce(
      async () =>
        new Response(
          JSON.stringify({ code: 400, code_message: 'SERVER_ERR_COMMON' }),
          { status: 400 },
        ),
    );
    (globalThis.fetch as jest.Mock).mockImplementationOnce(
      async () =>
        new Response(JSON.stringify({ code: 200, data: { total: 60500 } }), {
          status: 200,
        }),
    );
    await expect(
      new GhnShippingService(configService).quote(
        input,
        AbortSignal.timeout(2000),
      ),
    ).resolves.toEqual({ fee: 60500, estimatedDeliveryAt: null });
  });

  it('does not contact a carrier when seller carrierShopId is missing', async () => {
    await expect(
      new GhnShippingService(configService).quote(
        { ...input, carrierShopId: undefined },
        AbortSignal.timeout(2000),
      ),
    ).rejects.toThrow('CARRIER_NOT_CONFIGURED');
    expect(requests).toHaveLength(0);
  });

  it('uses one heavy parcel and rejects unsupported declared values instead of silently capping', async () => {
    await new GhnShippingService(configService).quote(
      { ...input, parcel: { ...input.parcel, weightGrams: 20000 } },
      AbortSignal.timeout(2000),
    );
    const body = requests.find((r) => r.url.endsWith('/preview'))!.body;
    expect(body.service_type_id).toBe(5);
    expect(body.items).toHaveLength(1);
    await expect(
      new GhnShippingService(configService).quote(
        { ...input, value: 5000001 },
        AbortSignal.timeout(2000),
      ),
    ).rejects.toThrow('DECLARED_VALUE_LIMIT');
  });
});
