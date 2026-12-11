import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import { Order } from '@/modules/order/entities';
import {
  PAYMENT_ATTEMPT_STATE,
  PAYMENT_PROVIDER,
  PAYOS_STATUS,
} from '@/modules/payment/constants/payment.constant';
import { PaymentAttempt } from '@/modules/payment/entities';
import { PaymentService } from '@/modules/payment/payment.service';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';
import { WalletCheckoutHold } from '@/modules/wallet/entities';

function createLatePaymentFixture() {
  const now = new Date('2026-12-11T10:00:00.000Z');
  const attempt: Partial<PaymentAttempt> = {
    id: '11111111-1111-4111-8111-111111111111',
    checkoutId: '22222222-2222-4222-8222-222222222222',
    buyerId: '33333333-3333-4333-8333-333333333333',
    provider: PAYMENT_PROVIDER.PAYOS,
    providerOrderCode: '99887766',
    amount: 230000,
    state: PAYMENT_ATTEMPT_STATE.PENDING,
    orders: [
      {
        checkoutOrderId: 'co-1',
        shopId: 'shop-1',
        shopName: 'Shop 1',
        subtotal: 200000,
        shippingFee: 30000,
        coinDiscount: 0,
        address: {} as never,
        items: [{ productId: 'prod-1' } as never],
      },
    ],
  };
  const checkout: Partial<Checkout> = {
    id: attempt.checkoutId,
    buyerId: attempt.buyerId,
    status: CHECKOUT_STATUS.EXPIRED,
    expiresAt: new Date(now.getTime() - 60_000),
    coinDiscount: 0,
  };
  const manager = {
    query: jest.fn(async () => [{ now }]),
    findOneOrFail: jest.fn(async (entity: unknown) => {
      if (entity === PaymentAttempt) return attempt;
      if (entity === Checkout) return checkout;
      throw new Error('Not found');
    }),
    find: jest.fn(async (entity: unknown) => {
      if (entity === Product) {
        return [
          { id: 'prod-1', status: ProductStatus.ACTIVE, reservationId: null },
        ];
      }
      if (entity === Shop) {
        return [{ id: 'shop-1', status: ShopStatus.ACTIVE }];
      }
      return [];
    }),
    existsBy: jest.fn(async (entity: unknown) => {
      if (entity === WalletCheckoutHold) return false;
      if (entity === Order) return false;
      return false;
    }),
    save: jest.fn(async (value: unknown) => value),
  };
  const db = {
    manager,
    transaction: jest.fn(async (fn: (mgr: typeof manager) => unknown) =>
      fn(manager),
    ),
  };
  return { db, manager, attempt };
}

describe('Late-payment direct wallet credit', () => {
  it('credits buyer wallet immediately inside applyResult and marks attempt REFUNDED', async () => {
    const f = createLatePaymentFixture();
    const creditLatePaymentRefund = jest
      .fn()
      .mockResolvedValue({ id: 'credit-1' });
    const service = new PaymentService(
      f.db as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      { creditLatePaymentRefund } as never,
    );

    await service.applyResult(f.attempt.id!, {
      orderCode: 99887766,
      status: PAYOS_STATUS.PAID,
      amount: 230000,
      amountPaid: 230000,
      providerTransId: 'FT24001',
    });

    expect(creditLatePaymentRefund).toHaveBeenCalledWith(f.manager, {
      userId: f.attempt.buyerId,
      paymentId: f.attempt.id,
      amount: 230000,
    });
    expect(f.attempt.state).toBe(PAYMENT_ATTEMPT_STATE.REFUNDED);
  });

  it('propagates wallet credit failure so the transaction rolls back for webhook retry', async () => {
    const f = createLatePaymentFixture();
    const service = new PaymentService(
      f.db as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {
        creditLatePaymentRefund: jest
          .fn()
          .mockRejectedValue(new Error('Wallet cap exceeded')),
      } as never,
    );

    await expect(
      service.applyResult(f.attempt.id!, {
        orderCode: 99887766,
        status: PAYOS_STATUS.PAID,
        amount: 230000,
        amountPaid: 230000,
        providerTransId: 'FT24001',
      }),
    ).rejects.toThrow('Wallet cap exceeded');
    expect(f.attempt.state).toBe(PAYMENT_ATTEMPT_STATE.PENDING);
  });
});
