import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import { isDeepStrictEqual } from 'node:util';

import z from 'zod';

import { loadTypeScriptModule } from '../support/typescript-module-loader.mjs';

const constants = await loadTypeScriptModule(
  new URL(
    '../../src/modules/checkout/constants/shipping-quote.constant.ts',
    import.meta.url,
  ),
);
const coinConstants = await loadTypeScriptModule(
  new URL('../../src/modules/coins/constants/coin.constant.ts', import.meta.url),
);
const coinSource = (
  await readFile(
    new URL('../../src/modules/coins/schemas/coin.schema.ts', import.meta.url),
    'utf8',
  )
).replace(/^import[\s\S]*?from ['"][^'"]+['"];\s*/gm, '');
globalThis.__coinSchemaTestDependencies = {
  ...coinConstants,
  ConflictException: Error,
  dateTimeSchema: z.string(),
  z,
};
const { allocateCoins } = await import(
  `data:text/javascript;base64,${Buffer.from(`const { ${Object.keys(globalThis.__coinSchemaTestDependencies).join(', ')} } = globalThis.__coinSchemaTestDependencies;\n${stripTypeScriptTypes(coinSource, { mode: 'transform' })}\n//# sourceURL=coin-schema-under-test.js`).toString('base64')}`
);
let quote;
globalThis.__paymentPricingDependencies = {
  ...constants,
  isDeepStrictEqual,
  allocateCoins,
  ConflictException: Error,
  CheckoutOrder: class {},
};
const source = (
  await readFile(
    new URL('../../src/modules/payment/payment.pricing.ts', import.meta.url),
    'utf8',
  )
)
  .replace(/^import[\s\S]*?from ['"][^'"]+['"];\s*/gm, '')
  .replace(/@Injectable\(\)/g, '');
const { PaymentPricing } = await import(
  `data:text/javascript;base64,${Buffer.from(`const { isDeepStrictEqual, allocateCoins, ConflictException, CheckoutOrder, SHIPPING_QUOTE_STATUS } = globalThis.__paymentPricingDependencies;\n${stripTypeScriptTypes(source, { mode: 'transform' })}\n//# sourceURL=payment-pricing-under-test.js`).toString('base64')}`
);

test('pricing requires a current complete server quote and snapshots Shop money, address and items', async () => {
  const order = {
    id: 'order',
    shopId: 'shop',
    shop: { name: 'Shop' },
    subtotal: 200000,
    address: { recipientName: 'Buyer' },
    items: [{ productId: 'product', price: 200000 }],
  };
  const manager = { find: async () => [order] };
  const pricing = new PaymentPricing();
  quote = {
    quotedAddress: order.address,
    status: 'AVAILABLE',
    grandTotal: 230000,
    quotedAt: new Date().toISOString(),
    orders: [
      { orderId: 'order', shopId: 'shop', status: 'AVAILABLE', fee: 30000 },
    ],
  };
  const prepared = () => ({ checkoutId: 'checkout', quote });
  assert.deepEqual(
    await pricing.snapshot(
      manager,
      { id: 'checkout', address: order.address },
      prepared(),
    ),
    [
      {
        coinDiscount: 0,
        checkoutOrderId: 'order',
        shopId: 'shop',
        shopName: 'Shop',
        subtotal: 200000,
        shippingFee: 30000,
        address: order.address,
        items: order.items.map((item) => ({ ...item, coinDiscount: 0 })),
      },
    ],
  );
  await assert.rejects(
    pricing.snapshot(
      manager,
      { id: 'checkout', address: { ...order.address, wardCode: 'new-ward' } },
      prepared(),
    ),
    /Refresh the shipping quote/,
  );
  quote.status = 'EXPIRED';
  await assert.rejects(
    pricing.snapshot(manager, { id: 'checkout' }, prepared()),
  );
  quote.status = 'AVAILABLE';
  quote.grandTotal = 1;
  await assert.rejects(
    pricing.snapshot(manager, { id: 'checkout' }, prepared()),
  );
  quote.grandTotal = 230000;
  quote.orders[0].shopId = 'different-shop';
  await assert.rejects(
    pricing.snapshot(manager, { id: 'checkout' }, prepared()),
  );
});
