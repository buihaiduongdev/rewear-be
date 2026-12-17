import { hasDeliveryProof } from '@/modules/ratings/ratings.service';

it('does not treat a cancellation preceding delivery as verified eligibility', () => {
  const deliveredAt = new Date('2026-01-02');
  expect(
    hasDeliveryProof(
      {
        deliveryVerifiedAt: deliveredAt,
        cancelledAt: new Date('2026-01-01'),
      } as never,
      new Date('2026-01-03'),
    ),
  ).toBe(false);
});
