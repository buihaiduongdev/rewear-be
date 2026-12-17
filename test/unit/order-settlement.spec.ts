import ms from 'ms';

import { isSettlementWindowDue } from '@/modules/order/order-settlement.service';

describe('72 continuous hour dispute window', () => {
  const deliveredAt = new Date('2026-11-13T15:00:00.000Z');
  const disputeDeadlineAt = new Date(deliveredAt.getTime() + ms('72h'));
  const order = { deliveryVerifiedAt: deliveredAt, disputeDeadlineAt };

  it('includes a weekend and does not release one millisecond early', () => {
    expect(
      isSettlementWindowDue(order, new Date(disputeDeadlineAt.getTime() - 1)),
    ).toBe(false);
    expect(isSettlementWindowDue(order, disputeDeadlineAt)).toBe(true);
  });

  it('requires verified delivery and the full 72h deadline', () => {
    expect(
      isSettlementWindowDue(
        { ...order, deliveryVerifiedAt: null },
        disputeDeadlineAt,
      ),
    ).toBe(false);
    expect(
      isSettlementWindowDue(
        { ...order, disputeDeadlineAt: deliveredAt },
        disputeDeadlineAt,
      ),
    ).toBe(false);
  });

  it('rejects a shortened window', () => {
    const shortDeadline = new Date(deliveredAt.getTime() + ms('1h'));
    expect(
      isSettlementWindowDue(
        { ...order, disputeDeadlineAt: shortDeadline },
        disputeDeadlineAt,
      ),
    ).toBe(false);
  });
});
