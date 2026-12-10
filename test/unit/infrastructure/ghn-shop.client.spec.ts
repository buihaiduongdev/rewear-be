import { GhnShippingService } from '@/infrastructure/shipping/provider/ghn/ghn-shipping.service';
import type { ConfigService } from '@/modules/config';
import { shippingSchema } from '@/modules/config/schemas';

const configService = {
  get shipping() {
    return shippingSchema.parse({
      ghn: {
        baseUrl: process.env.GHN_BASE_URL || undefined,
        token: process.env.GHN_TOKEN || undefined,
        shopId: process.env.GHN_SHOP_ID || undefined,
      },
    });
  },
} as ConfigService;

const keys = ['GHN_TOKEN', 'GHN_SHOP_ID'];
const original = keys.map((key) => process.env[key]);
const input = {
  name: 'Example shop',
  phone: '0912345678',
  address: '1 Example Street',
  districtId: 123,
  wardCode: '12345',
};
const platformShop = {
  _id: 321,
  name: 'Platform',
  phone: '0912345678',
  address: 'Test',
  district_id: 123,
  ward_code: '12345',
  status: 1,
};
const shopList = (shops: unknown[]) =>
  new Response(JSON.stringify({ code: 200, data: { last_offset: 0, shops } }), {
    status: 200,
  });

it('finds an existing registration even if its warehouse is inactive', async () => {
  jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    shopList([
      {
        ...platformShop,
        name: '  EXAMPLE SHOP ',
        phone: input.phone,
        address: input.address,
        status: 0,
      },
    ]),
  );
  await expect(
    new GhnShippingService(configService).findMatchingShop(input),
  ).resolves.toMatchObject({ shopId: 321, active: false });
});

it('does not claim absence if the provider listing is incomplete', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockImplementation(() =>
    Promise.resolve(
      new Response(
        JSON.stringify({
          code: 200,
          data: { last_offset: 100, shops: [platformShop] },
        }),
        { status: 200 },
      ),
    ),
  );
  await expect(
    new GhnShippingService(configService).findMatchingShop(input),
  ).rejects.toThrow('GHN_SHOP_LIST_INCOMPLETE');
  expect(fetchMock).not.toHaveBeenCalledWith(
    expect.stringContaining('/register'),
    expect.anything(),
  );
});

it('rejects an inactive configured registration shop without submitting a create request', async () => {
  const fetchMock = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(shopList([{ ...platformShop, status: 0 }]));
  await expect(
    new GhnShippingService(configService).createShop(input),
  ).rejects.toThrow('GHN_REGISTRATION_SHOP_UNAVAILABLE');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock.mock.calls[0][1]?.method).not.toBe('POST');
});

beforeEach(() => {
  Object.assign(process.env, {
    GHN_TOKEN: 'test-token',
    GHN_SHOP_ID: '321',
  });
});
afterEach(() => {
  jest.restoreAllMocks();
  keys.forEach((key, index) => {
    if (original[index] === undefined) delete process.env[key];
    else process.env[key] = original[index];
  });
});

it('uses the platform account and returns the new GHN shop ID', async () => {
  const fetchMock = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(shopList([platformShop]))
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ code: 200, data: { shop_id: 456 } }), {
        status: 200,
      }),
    );
  await expect(
    new GhnShippingService(configService).createShop(input),
  ).resolves.toEqual({
    status: 'CREATED',
    shopId: 456,
  });
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(fetchMock.mock.calls[1][1]?.headers).toMatchObject({ ShopId: '321' });
});

it('keeps uncertain results unknown without issuing another creation request', async () => {
  const fetchMock = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(shopList([platformShop]))
    .mockRejectedValue(new Error('timeout'));
  await expect(
    new GhnShippingService(configService).createShop(input),
  ).resolves.toEqual({
    status: 'UNKNOWN',
  });
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

it('returns an empty list for an unavailable GHN district catalogue', async () => {
  jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(
      new Response(JSON.stringify({ code: 200, data: null }), { status: 200 }),
    );
  await expect(
    new GhnShippingService(configService).districts(1),
  ).resolves.toEqual([]);
});

it('discovers an active registration header and returns a distinct seller warehouse ID with token only', async () => {
  delete process.env.GHN_SHOP_ID;
  const fetchMock = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          code: 200,
          data: {
            last_offset: 321,
            shops: [
              {
                _id: 321,
                name: 'Platform',
                phone: '0912345678',
                address: 'Test',
                district_id: 123,
                ward_code: '12345',
                status: 1,
              },
            ],
          },
        }),
        { status: 200 },
      ),
    )
    .mockResolvedValueOnce(
      new Response(JSON.stringify({ code: 200, data: { shop_id: 456 } }), {
        status: 200,
      }),
    );
  await expect(
    new GhnShippingService(configService).createShop(input),
  ).resolves.toEqual({
    status: 'CREATED',
    shopId: 456,
  });
  expect(String(fetchMock.mock.calls[0][0])).toContain('/v2/shop/all');
  expect(fetchMock.mock.calls[0][1]?.headers).not.toHaveProperty('ShopId');
  expect(fetchMock.mock.calls[1][1]?.headers).toMatchObject({ ShopId: '321' });
  expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({
    name: input.name,
    address: input.address,
  });
});

it('reads a terminal null shop page without requiring a global Shop ID', async () => {
  delete process.env.GHN_SHOP_ID;
  jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(
      new Response(
        JSON.stringify({ code: 200, data: { last_offset: 0, shops: null } }),
        { status: 200 },
      ),
    );
  await expect(
    new GhnShippingService(configService).findOwnedShop(456),
  ).resolves.toBeNull();
});

it('does not register blindly when the platform has no active GHN shop', async () => {
  delete process.env.GHN_SHOP_ID;
  const fetchMock = jest
    .spyOn(globalThis, 'fetch')
    .mockResolvedValue(
      new Response(
        JSON.stringify({ code: 200, data: { last_offset: 0, shops: null } }),
        { status: 200 },
      ),
    );
  await expect(
    new GhnShippingService(configService).createShop(input),
  ).rejects.toThrow('GHN_NO_ACTIVE_REGISTRATION_SHOP');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(fetchMock.mock.calls[0][1]?.method).not.toBe('POST');
});
