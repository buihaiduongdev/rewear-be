import { ghnWebhookSchema } from '@/modules/shipment/schemas/shipment.schema';

const shipmentId = '7f6bc984-bbf5-4bea-9eb1-01a6de8299ba';
const carrierCallback = {
  OrderCode: 'LYN7FG',
  Status: 'ready_to_pick',
  Type: 'Switch_status',
  Time: '2026-12-09T05:22:52.566Z',
};

it.each(['', 'SHOP-2026-00193'])(
  'uses the GHN order code when ClientOrderCode is %j',
  (ClientOrderCode) => {
    const parsed = ghnWebhookSchema.parse({
      ...carrierCallback,
      ClientOrderCode,
    });
    expect(parsed.OrderCode).toBe(carrierCallback.OrderCode);
    expect(parsed.ClientOrderCode).toBeUndefined();
    expect(parsed.Type).toBe('switch_status');
  },
);

it('preserves the Rewear shipment UUID when GHN echoes it', () => {
  const parsed = ghnWebhookSchema.parse({
    ...carrierCallback,
    ClientOrderCode: shipmentId,
  });

  expect(parsed.ClientOrderCode).toBe(shipmentId);
  expect(parsed.Type).toBe('switch_status');
});
