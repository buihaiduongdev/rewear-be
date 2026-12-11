import { assertExactTransfer } from '@/modules/shop-finance/shop-payout.service';

describe('manual payout invariants', () => {
  it('requires exact received amount and the original recipient', () => {
    const recipient = {
      bankCode: 'VCB',
      accountNumber: '123456',
      accountName: 'Recipient',
    };
    expect(() =>
      assertExactTransfer(100, recipient, { ...recipient, amount: 99 }),
    ).toThrow('Bank evidence does not match payout snapshot');
    expect(() =>
      assertExactTransfer(100, recipient, {
        ...recipient,
        accountNumber: '654321',
        amount: 100,
      }),
    ).toThrow('Bank evidence does not match payout snapshot');
    expect(() =>
      assertExactTransfer(100, recipient, { ...recipient, amount: 100 }),
    ).not.toThrow();
  });
});
