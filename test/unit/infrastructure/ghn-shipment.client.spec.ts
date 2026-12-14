import type { CarrierQuoteInput } from '@/infrastructure/shipping';
import { GhnShippingService } from '@/infrastructure/shipping/provider/ghn/ghn-shipping.service';
import type { ConfigService } from '@/modules/config';

const configService = {
  shipping: {
    ghn: {
      baseUrl: 'https://dev-online-gateway.ghn.vn',
      token: 'secret-token',
    },
  },
} as ConfigService;

const id = '55eb1e27-2a90-4b73-8856-47f2485bdc42';
const address = {
  name: 'Test',
  phone: '0912345678',
  addressLine1: 'Test street',
  countryCode: 'VN',
  provinceId: 201,
  provinceName: 'Hà Nội',
  districtId: 1489,
  districtName: 'Quận Hoàn Kiếm',
  wardCode: '1A0206',
  wardName: 'Phường Hàng Bài',
};
const input: CarrierQuoteInput = {
  from: address,
  to: address,
  parcel: { weightGrams: 800, lengthCm: 30, widthCm: 20, heightCm: 25 },
  value: 500000,
  carrierShopId: 123,
};
let data: unknown;
let status: number;
let requests: Array<{ url: string; options: RequestInit | undefined }>;
let client: GhnShippingService;
beforeEach(() => {
  requests = [];
  status = 200;
  data = {
    order_code: 'GHN123',
    client_order_code: id,
    shop_id: 123,
    status: 'delivered',
    updated_date: '2026-11-01T01:00:00Z',
    cod_amount: 530000,
    payment_type_id: 1,
    is_cod_collected: false,
    is_cod_transferred: false,
    cod_collect_date: null,
    cod_transfer_date: null,
  };
  jest.spyOn(globalThis, 'fetch').mockImplementation(async (url, options) => {
    requests.push({ url: String(url), options });
    const path = String(url);
    const result = path.includes('/province/all')
      ? [{ _id: 1, name: 'Province', status: 1 }]
      : path.includes('/ward/')
        ? [{ _id: 2, name: 'Ward', status: 1 }]
        : data;
    return new Response(
      JSON.stringify({
        code: status,
        data: result,
        message: 'secret-token private-address',
      }),
      { status },
    );
  });
  client = new GhnShippingService(configService);
});
afterEach(() => {
  jest.restoreAllMocks();
});
it('prepares immutable sender-paid COD payload from canonical address mapping', async () => {
  const payload = await client.prepare(input, 530000, id);
  expect(payload).toMatchObject({
    client_order_code: id,
    cod_amount: 530000,
    cod_failed_amount: 0,
    payment_type_id: 1,
    insurance_value: 500000,
    from_ward_code: '1A0206',
  });
  expect(Object.isFrozen(payload)).toBe(true);
  expect(Object.isFrozen(payload.items)).toBe(true);
});
it.each([50000001, -1, 1.5])('rejects invalid COD %s', async (amount) => {
  await expect(client.prepare(input, amount, id)).rejects.toThrow(
    'GHN_BOOKING_UNAVAILABLE',
  );
  expect(requests).toHaveLength(0);
});
it('rejects parcel limits before address lookup', async () => {
  await expect(
    client.prepare(
      { ...input, parcel: { ...input.parcel, weightGrams: 0 } },
      530000,
      id,
    ),
  ).rejects.toThrow('GHN_BOOKING_UNAVAILABLE');
  expect(requests).toHaveLength(0);
});
it('requires valid carrierShopId before querying', async () => {
  await expect(client.query(id)).rejects.toThrow('GHN_BOOKING_UNAVAILABLE');
  expect(requests).toHaveLength(0);
});
it('queries exact client reference and keeps delivery independent of COD collection', async () => {
  expect(await client.query(id, 123)).toEqual({
    orderCode: 'GHN123',
    clientCode: id,
    shopId: 123,
    status: 'delivered',
    updatedAt: '2026-11-01T01:00:00.000Z',
    codAmount: 530000,
    paymentType: 1,
    codCollected: false,
    codTransferred: false,
    collectedAt: null,
    transferredAt: null,
  });
  expect(requests[0].url).toContain(
    'detail-by-client-code?client_order_code=' + id,
  );
  expect(requests[0].options).toMatchObject({
    method: 'GET',
    redirect: 'error',
    headers: { Token: 'secret-token', ShopId: '123' },
  });
});
it('verifies cancellation for a known waybill after GHN changes the client reference', async () => {
  data = {
    ...(data as object),
    status: 'cancel',
    client_order_code: '',
  };
  await expect(client.query(id, 123, 'GHN123')).resolves.toMatchObject({
    orderCode: 'GHN123',
    clientCode: id,
    shopId: 123,
    status: 'cancel',
  });
  expect(requests[0].url).toContain('/detail?order_code=GHN123');
  await expect(client.query(id, 123)).rejects.toThrow(
    'GHN_BOOKING_UNAVAILABLE',
  );
});

it.each([
  { order_code: 'OTHER', status: 'cancel' },
  { shop_id: 124, status: 'cancel' },
  { status: 'picked' },
])(
  'rejects an unrelated result during cancellation lookup %j',
  async (patch) => {
    data = { ...(data as object), client_order_code: '', ...patch };
    await expect(client.query(id, 123, 'GHN123')).rejects.toThrow(
      'GHN_BOOKING_UNAVAILABLE',
    );
  },
);

it.each([
  { shop_id: 124 },
  { client_order_code: 'wrong' },
  { cod_amount: -1 },
  { payment_type_id: 2 },
  { updated_date: 'invalid' },
  { is_cod_collected: 'true' },
])('rejects untrusted carrier snapshot %j', async (patch) => {
  data = { ...(data as object), ...patch };
  await expect(client.query(id, 123)).rejects.toThrow(
    'GHN_BOOKING_UNAVAILABLE',
  );
});
it('sanitizes HTTP failures', async () => {
  status = 500;
  await expect(client.query(id, 123)).rejects.toThrow(
    'GHN_BOOKING_UNAVAILABLE',
  );
});
it('creates prepared payload and returns sanitized result', async () => {
  const payload = await client.prepare(input, 530000, id);
  data = {
    order_code: 'GHN123',
    total_fee: 22000,
    expected_delivery_time: '2026-11-02T01:00:00Z',
  };
  expect(await client.create(payload, 123)).toEqual({
    orderCode: 'GHN123',
    fee: 22000,
    estimatedDeliveryAt: '2026-11-02T01:00:00.000Z',
  });
  expect(requests.at(-1)?.url).toMatch(/shipping-order\/create$/);
});
it('matches cancellation result to requested order', async () => {
  data = [{ order_code: 'other', result: true }];
  await expect(client.cancel('GHN123', 123)).rejects.toThrow(
    'GHN_BOOKING_UNAVAILABLE',
  );
  data = [{ order_code: 'GHN123', result: false }];
  expect(await client.cancel('GHN123', 123)).toBe(false);
});
it('generates staging A5 print URL from an encoded token', async () => {
  data = { token: 'print-token' };
  expect(await client.print('GHN123', 123)).toEqual({
    url: 'https://dev-online-gateway.ghn.vn/a5/public-api/printA5?token=print-token',
  });
  expect(requests[0].url).toMatch(/v2\/a5\/gen-token$/);
});

describe('return requests', () => {
  it.each([true, false])(
    'returns per-order acknowledgement %s from the sandbox endpoint',
    async (acknowledged) => {
      data = [{ order_code: 'GHN123', result: acknowledged, message: 'OK' }];
      expect(await client.requestReturn('GHN123', 123)).toBe(acknowledged);
      expect(requests).toHaveLength(1);
      expect(requests[0]).toMatchObject({
        url: 'https://dev-online-gateway.ghn.vn/shiip/public-api/v2/switch-status/return',
        options: {
          method: 'POST',
          headers: {
            Token: 'secret-token',
            ShopId: '123',
            'Content-Type': 'application/json',
          },
          body: '{"order_codes":["GHN123"]}',
          redirect: 'error',
        },
      });
    },
  );
  it.each(
    [
      [],
      [{ order_code: 'other', result: true }],
      [{ order_code: 'GHN123', result: 'true' }],
      [{ order_code: 'GHN123' }],
      [
        { order_code: 'GHN123', result: true },
        { order_code: 'GHN123', result: true },
      ],
    ].map((response) => [response]),
  )('rejects an untrusted return acknowledgement %j', async (response) => {
    data = response;
    await expect(client.requestReturn('GHN123', 123)).rejects.toThrow(
      'GHN_BOOKING_UNAVAILABLE',
    );
  });
  it.each(['', 'GHN/123', 'x'.repeat(51)])(
    'rejects invalid return order code %s before HTTP',
    async (code) => {
      await expect(client.requestReturn(code, 123)).rejects.toThrow(
        'GHN_BOOKING_UNAVAILABLE',
      );
      expect(requests).toHaveLength(0);
    },
  );
  it('requires valid carrierShopId before HTTP', async () => {
    await expect(client.requestReturn('GHN123')).rejects.toThrow(
      'GHN_BOOKING_UNAVAILABLE',
    );
    expect(requests).toHaveLength(0);
  });
  it('sanitizes carrier HTTP failures without exposing response data', async () => {
    status = 500;
    await expect(client.requestReturn('GHN123', 123)).rejects.toMatchObject({
      message: 'GHN_BOOKING_UNAVAILABLE',
    });
  });
  it('sanitizes transport failures', async () => {
    jest
      .mocked(fetch)
      .mockRejectedValueOnce(new Error('secret-token private-address'));
    await expect(client.requestReturn('GHN123', 123)).rejects.toMatchObject({
      message: 'GHN_BOOKING_UNAVAILABLE',
    });
  });
});

describe('connected pickup without a global GHN Shop ID', () => {
  it.each(['prepare', 'create', 'cancel', 'requestReturn', 'print'] as const)(
    '%s uses the connected pickup shop',
    async (operation) => {
      const payload = await client.prepare(input, 530000, id);
      requests = [];
      const preparedExpected = expect.objectContaining({
        client_order_code: id,
        cod_amount: 530000,
      });
      let result: unknown;
      let expected: unknown;
      if (operation === 'prepare') {
        result = await client.prepare(
          { ...input, carrierShopId: 456 },
          530000,
          id,
        );
        expected = preparedExpected;
      } else if (operation === 'create') {
        data = { order_code: 'GHN123', total_fee: 22000 };
        result = await client.create(payload, 456);
        expected = {
          orderCode: 'GHN123',
          fee: 22000,
          estimatedDeliveryAt: null,
        };
      } else if (operation === 'print') {
        data = { token: 'print-token' };
        result = await client.print('GHN123', 456);
        expected = {
          url: 'https://dev-online-gateway.ghn.vn/a5/public-api/printA5?token=print-token',
        };
      } else {
        data = [{ order_code: 'GHN123', result: true }];
        result = await client[operation]('GHN123', 456);
        expected = true;
      }
      expect(result).toEqual(expected);
      expect(
        requests.map((request) =>
          new Headers(request.options?.headers).get('ShopId'),
        ),
      ).toEqual(operation === 'prepare' ? [] : ['456']);
    },
  );
});
