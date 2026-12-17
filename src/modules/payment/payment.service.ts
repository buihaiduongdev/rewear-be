import { randomUUID } from 'node:crypto';

import {
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import ms from 'ms';
import { DataSource, EntityManager, In } from 'typeorm';

import { MAX_VND_AMOUNT } from '@/common/constants/money.constant';
import {
  generatePayosOrderCode,
  PaymentGatewayService,
  type PaymentLinkResult,
  type PaymentWebhookResult,
} from '@/infrastructure/payment';
import { CHECKOUT_STATUS } from '@/modules/checkout/constants/checkout.constant';
import { Checkout } from '@/modules/checkout/entities/checkout.entity';
import { CoinService } from '@/modules/coins/coin.service';
import { OutboxService } from '@/modules/event/outbox.service';
import {
  assertActiveCheckoutShops,
  clearCheckoutCartItems,
  createOrdersFromSnapshots,
} from '@/modules/order/checkout-order-creation.helper';
import { ORDER_PAYMENT_METHOD } from '@/modules/order/constants/order.constant';
import { Order } from '@/modules/order/entities';
import {
  assertOrderPlacementLimits,
  getOrderPlacementRestriction,
} from '@/modules/order/order-placement-limits';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';
import { User } from '@/modules/user/entities';
import {
  WALLET_CREDIT_REASON,
  WALLET_TRANSACTION_TYPE,
} from '@/modules/wallet/constants/wallet.constant';
import { WalletTransaction } from '@/modules/wallet/entities';
import { WalletService } from '@/modules/wallet/wallet.service';

import {
  ACTIVE_ATTEMPT_STATES,
  PAYMENT_ATTEMPT_STATE,
  PAYMENT_CAPTURE_DISPOSITION,
  PAYMENT_MAX_AMOUNT,
  PAYMENT_MIN_AMOUNT,
  PAYMENT_PROVIDER,
  PAYMENT_PROVIDER_OUTCOME,
  PAYMENT_QUERY_LEASE_MS,
  PAYMENT_REFUND_STATUS,
  PAYOS_STATUS,
  SETTLED_ATTEMPT_STATES,
} from './constants/payment.constant';
import { PaymentAttempt } from './entities';
import { PaymentPricing } from './payment.pricing';
import {
  canStartAttempt,
  captureDisposition,
  firstReconciliationAt,
  providerOutcome,
} from './policies/payment.policy';
import type {
  CreatePaymentInput,
  PaymentProvider,
  PaymentRefundQuery,
} from './schemas/payment.schema';

@Injectable()
export class PaymentService {
  constructor(
    private readonly db: DataSource,
    private readonly paymentGateway: PaymentGatewayService,
    private readonly paymentPricing: PaymentPricing,
    private readonly outboxService: OutboxService,
    private readonly coinService: CoinService,
    @Inject(forwardRef(() => WalletService))
    private readonly walletService: WalletService,
  ) {}

  async listRefunds(state: PaymentRefundQuery['state']) {
    const query = this.db
      .getRepository(PaymentAttempt)
      .createQueryBuilder('attempt')
      .leftJoin(
        WalletTransaction,
        'credit',
        'credit.paymentId = attempt.id AND credit.type = :txType AND credit.reason = :reason',
        {
          txType: WALLET_TRANSACTION_TYPE.CREDIT,
          reason: WALLET_CREDIT_REASON.LATE_PAYMENT_REFUND,
        },
      )
      .where('(credit.id IS NOT NULL OR attempt.state = :reviewState)', {
        reviewState: PAYMENT_ATTEMPT_STATE.REFUND_REQUIRED,
      });
    if (state) {
      query.andWhere(
        state === PAYMENT_REFUND_STATUS.COMPLETED
          ? 'credit.id IS NOT NULL'
          : 'credit.id IS NULL',
      );
    }
    const refunds = await query
      .select('attempt.id', 'paymentId')
      .addSelect('attempt.checkoutId', 'checkoutId')
      .addSelect('attempt.provider', 'provider')
      .addSelect('attempt.providerTransId', 'providerTransId')
      .addSelect('COALESCE(credit.amount, attempt.capturedAmount)', 'amount')
      .addSelect('COALESCE(credit.createdAt, attempt.updatedAt)', 'createdAt')
      .addSelect(
        'CASE WHEN credit.id IS NULL THEN :review ELSE :complete END',
        'state',
      )
      .setParameters({
        review: PAYMENT_REFUND_STATUS.REVIEW_REQUIRED,
        complete: PAYMENT_REFUND_STATUS.COMPLETED,
      })
      .orderBy('COALESCE(credit.createdAt, attempt.updatedAt)', 'DESC')
      .addOrderBy('attempt.id', 'DESC')
      .limit(100)
      .getRawMany<{
        paymentId: string;
        checkoutId: string;
        provider: string;
        providerTransId: string | null;
        amount: string | number | null;
        createdAt: Date;
        state: string;
      }>();
    return {
      refunds: refunds.map((refund) => ({
        ...refund,
        amount: refund.amount === null ? null : Number(refund.amount),
      })),
    };
  }

  async create(
    buyerId: string,
    checkoutId: string,
    { requestId }: CreatePaymentInput,
    provider: PaymentProvider = PAYMENT_PROVIDER.PAYOS,
  ) {
    const existing = await this.db.getRepository(PaymentAttempt).findOneBy({
      checkoutId,
      buyerId,
      requestId,
    });
    if (existing) return this.findMine(buyerId, existing.id);

    const quote = await this.paymentPricing.quote(buyerId, checkoutId);
    const prepared = await this.db.transaction(async (manager) => {
      await manager.findOne(User, {
        where: { id: buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      return this.prepareAttempt(
        manager,
        buyerId,
        checkoutId,
        requestId,
        quote,
        provider,
      );
    });
    if (!prepared.send) return this.findMine(buyerId, prepared.attempt.id);

    const { attempt, expiresAt } = prepared;
    try {
      const created = await this.paymentGateway.createPaymentLink({
        orderCode: Number(attempt.providerOrderCode),
        amount: attempt.amount,
        description: `RW ${attempt.id.slice(0, 8).toUpperCase()}`,
        expiredAt: Math.floor(expiresAt.getTime() / 1000),
      });
      await this.db.transaction(async (manager) => {
        const current = await manager.findOneOrFail(PaymentAttempt, {
          where: { id: attempt.id },
          lock: { mode: 'pessimistic_write' },
        });
        if (!ACTIVE_ATTEMPT_STATES.includes(current.state)) return;
        const outcome = providerOutcome(created.status);
        current.state =
          created.status === PAYOS_STATUS.PENDING ||
          outcome === PAYMENT_PROVIDER_OUTCOME.PAID
            ? PAYMENT_ATTEMPT_STATE.PENDING
            : outcome === PAYMENT_PROVIDER_OUTCOME.FAILED
              ? PAYMENT_ATTEMPT_STATE.FAILED
              : PAYMENT_ATTEMPT_STATE.UNKNOWN;
        current.providerStatus = created.status;
        current.payUrl = created.checkoutUrl ?? null;
        await manager.save(current);
      });
    } catch {
      await this.db
        .getRepository(PaymentAttempt)
        .update(
          { id: attempt.id, state: PAYMENT_ATTEMPT_STATE.CREATING },
          { state: PAYMENT_ATTEMPT_STATE.UNKNOWN },
        );
    }
    return this.findMine(buyerId, attempt.id);
  }

  async findMine(buyerId: string, id: string) {
    const attempt = await this.db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id, buyerId });
    return {
      id,
      checkoutId: attempt.checkoutId,
      provider: attempt.provider ?? PAYMENT_PROVIDER.PAYOS,
      amount: attempt.amount,
      state: attempt.state,
      payUrl:
        attempt.state === PAYMENT_ATTEMPT_STATE.PENDING ? attempt.payUrl : null,
      paidAt: attempt.paidAt,
    };
  }

  async webhook(body: unknown) {
    let verified: PaymentWebhookResult;
    try {
      verified = await this.paymentGateway.verifyWebhook(body);
    } catch {
      throw new UnauthorizedException('Invalid PayOS webhook');
    }
    if (verified.isTestPing) return;
    await this.applyWebhook(verified);
  }

  async applyWebhook(verified: PaymentWebhookResult) {
    if (verified.isTestPing) return;
    const attempt = await this.db.getRepository(PaymentAttempt).findOneBy({
      providerOrderCode: String(verified.orderCode),
    });
    if (!attempt) {
      throw new UnauthorizedException('PayOS order reference mismatch');
    }
    await this.applyResult(attempt.id, {
      orderCode: verified.orderCode,
      status: verified.code === '00' ? PAYOS_STATUS.PAID : PAYOS_STATUS.PENDING,
      amount: verified.amount,
      amountPaid: verified.amount,
      providerTransId: verified.reference || null,
    });
  }

  async reconcile(buyerId: string, id: string) {
    await this.db
      .getRepository(PaymentAttempt)
      .findOneByOrFail({ id, buyerId });
    await this.queryAttempt(id);
    return this.findMine(buyerId, id);
  }

  async queryAttempt(id: string) {
    const orderCode = await this.db.transaction(async (manager) => {
      const now = new Date();
      const attempt = await manager.findOneOrFail(PaymentAttempt, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        !attempt.providerOrderCode ||
        !ACTIVE_ATTEMPT_STATES.includes(attempt.state) ||
        attempt.nextQueryAt > now
      ) {
        return null;
      }
      attempt.nextQueryAt = new Date(now.getTime() + PAYMENT_QUERY_LEASE_MS);
      await manager.save(attempt);
      return Number(attempt.providerOrderCode);
    });
    if (orderCode === null) return;

    try {
      const result = await this.paymentGateway.getPaymentLink(orderCode);
      await this.applyResult(id, result);
    } catch {
      /* Keep durable unknown state and lease for next retry. */
    }
  }

  async applyResult(id: string, result: PaymentLinkResult) {
    await this.db.transaction(async (manager) => {
      const now = new Date();
      const attempt = await manager.findOneOrFail(PaymentAttempt, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (
        attempt.providerOrderCode &&
        Number(attempt.providerOrderCode) !== result.orderCode
      ) {
        throw new UnauthorizedException('PayOS order reference mismatch');
      }
      if (SETTLED_ATTEMPT_STATES.includes(attempt.state)) return;

      if (result.status === PAYOS_STATUS.PAID) {
        await manager.findOne(User, {
          where: { id: attempt.buyerId },
          lock: { mode: 'pessimistic_write' },
        });
      }
      const checkout = await manager.findOneOrFail(Checkout, {
        where: { id: attempt.checkoutId },
        lock: { mode: 'pessimistic_write' },
      });
      const products = await this.lockProducts(manager, checkout);
      const outcome = await this.captureOutcome(
        manager,
        attempt,
        checkout,
        products,
        result,
        now,
      );
      attempt.providerStatus = result.status;

      if (outcome === PAYMENT_CAPTURE_DISPOSITION.FAILED) {
        attempt.state = PAYMENT_ATTEMPT_STATE.FAILED;
      } else if (outcome === PAYMENT_CAPTURE_DISPOSITION.UNKNOWN) {
        if (attempt.state !== PAYMENT_ATTEMPT_STATE.FAILED) {
          attempt.state = PAYMENT_ATTEMPT_STATE.UNKNOWN;
        }
      } else {
        await this.settleCapturedAttempt(
          manager,
          attempt,
          checkout,
          result,
          outcome,
          now,
        );
      }

      const remaining = (checkout.expiresAt?.getTime() ?? 0) - now.getTime();
      attempt.nextQueryAt = new Date(
        now.getTime() +
          (remaining > 0 && remaining <= ms('2m') ? ms('15s') : ms('1m')),
      );
      await manager.save(attempt);
    });
  }

  private async settleCapturedAttempt(
    manager: EntityManager,
    attempt: PaymentAttempt,
    checkout: Checkout,
    result: PaymentLinkResult,
    outcome:
      | typeof PAYMENT_CAPTURE_DISPOSITION.SETTLE
      | typeof PAYMENT_CAPTURE_DISPOSITION.REFUND,
    now: Date,
  ) {
    const providerTransId = result.providerTransId?.trim() || '';
    if (
      !providerTransId ||
      !Number.isSafeInteger(result.amountPaid) ||
      result.amountPaid <= 0 ||
      result.amountPaid > MAX_VND_AMOUNT
    ) {
      throw new ConflictException(
        'Invalid captured funds require reconciliation',
      );
    }
    attempt.providerTransId = providerTransId;
    attempt.capturedAmount = result.amountPaid;
    attempt.paidAt = now;

    if (outcome === PAYMENT_CAPTURE_DISPOSITION.REFUND) {
      await this.walletService.creditLatePaymentRefund(manager, {
        userId: attempt.buyerId,
        paymentId: attempt.id,
        amount: result.amountPaid,
      });
      attempt.state = PAYMENT_ATTEMPT_STATE.REFUNDED;
      return;
    }

    attempt.state = PAYMENT_ATTEMPT_STATE.PAID;
    await manager.save(attempt);
    const expectedIds = attempt.orders.flatMap((order) =>
      order.items.map((item) => item.productId),
    );
    await this.fulfilCapturedCheckout(
      manager,
      attempt,
      checkout,
      expectedIds,
      now,
    );
  }

  private async prepareAttempt(
    manager: EntityManager,
    buyerId: string,
    checkoutId: string,
    requestId: string,
    quote: Awaited<ReturnType<PaymentPricing['quote']>>,
    provider: PaymentProvider,
  ) {
    const now = new Date();
    const checkout = await manager.findOneOrFail(Checkout, {
      where: { id: checkoutId, buyerId },
      lock: { mode: 'pessimistic_write' },
    });
    const attempts = await manager.find(PaymentAttempt, {
      where: { checkoutId },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    const previous = attempts.find((item) => item.requestId === requestId);
    if (previous) {
      return {
        attempt: previous,
        send: false,
        expiresAt: checkout.expiresAt ?? now,
      };
    }

    const expiresAt = checkout.expiresAt;
    if (
      checkout.status !== CHECKOUT_STATUS.HELD ||
      !expiresAt ||
      expiresAt <= now
    ) {
      throw new ConflictException('An active checkout is required');
    }
    if (!canStartAttempt(attempts.map((item) => item.state))) {
      throw new ConflictException(
        'Resolve the previous payment or the three-attempt limit before trying again',
      );
    }

    const orders = await this.paymentPricing.snapshot(manager, checkout, quote);
    const amount = orders.reduce(
      (sum, order) =>
        sum + order.subtotal + order.shippingFee - (order.coinDiscount ?? 0),
      0,
    );
    if (
      !Number.isSafeInteger(amount) ||
      amount < PAYMENT_MIN_AMOUNT ||
      amount > PAYMENT_MAX_AMOUNT
    ) {
      throw new ConflictException('Checkout total is outside PayOS limits');
    }
    await assertOrderPlacementLimits(
      manager,
      buyerId,
      ORDER_PAYMENT_METHOD.PAYOS,
      orders.length,
      now,
    );
    const products = await this.lockProducts(manager, checkout);
    const expectedIds = orders.flatMap((order) =>
      order.items.map((item) => item.productId),
    );
    if (!this.ownsProducts(checkout, expectedIds, products)) {
      throw new ConflictException('Checkout stock is no longer reserved');
    }
    await assertActiveCheckoutShops(manager, orders);

    const attempt = await manager.save(
      PaymentAttempt,
      manager.create(PaymentAttempt, {
        id: randomUUID(),
        provider,
        checkoutId,
        buyerId,
        requestId,
        providerOrderCode: String(generatePayosOrderCode()),
        amount,
        orders,
        state: PAYMENT_ATTEMPT_STATE.CREATING,
        payUrl: null,
        providerTransId: null,
        providerStatus: null,
        capturedAmount: null,
        paidAt: null,
        nextQueryAt: new Date(
          firstReconciliationAt(now.getTime(), expiresAt.getTime()),
        ),
      }),
    );
    return { attempt, send: true, expiresAt };
  }

  private async captureOutcome(
    manager: EntityManager,
    attempt: PaymentAttempt,
    checkout: Checkout,
    products: Product[],
    result: PaymentLinkResult,
    now: Date,
  ) {
    const shopIds = [
      ...new Set(attempt.orders.map((order) => order.shopId)),
    ].sort();
    const shops = shopIds.length
      ? await manager.find(Shop, {
          where: { id: In(shopIds) },
          order: { id: 'ASC' },
          lock: { mode: 'pessimistic_read' },
        })
      : [];
    const shopsActive =
      shops.length === shopIds.length &&
      shops.every((shop) => shop.status === ShopStatus.ACTIVE);
    const expectedIds = attempt.orders.flatMap((order) =>
      order.items.map((item) => item.productId),
    );
    const disposition = captureDisposition({
      amount: result.amountPaid,
      expectedAmount: attempt.amount,
      status: result.status,
      checkoutState: checkout.status,
      expiresAt: checkout.expiresAt?.getTime() ?? 0,
      now: now.getTime(),
      alreadyPaid: await manager.existsBy(Order, {
        checkoutOrderId: In(
          attempt.orders.map((order) => order.checkoutOrderId),
        ),
      }),
      ownsAllProducts:
        attempt.orders.reduce(
          (sum, row) => sum + (row.coinDiscount ?? 0),
          0,
        ) === (checkout.coinDiscount ?? 0) &&
        shopsActive &&
        this.ownsProducts(checkout, expectedIds, products),
    });
    if (disposition !== PAYMENT_CAPTURE_DISPOSITION.SETTLE) return disposition;

    const restriction = await getOrderPlacementRestriction(
      manager,
      attempt.buyerId,
      ORDER_PAYMENT_METHOD.PAYOS,
      attempt.orders.length,
      now,
    );
    return restriction ? PAYMENT_CAPTURE_DISPOSITION.REFUND : disposition;
  }

  private async fulfilCapturedCheckout(
    manager: EntityManager,
    attempt: PaymentAttempt,
    checkout: Checkout,
    expectedIds: string[],
    now: Date,
  ) {
    const createdOrders = await createOrdersFromSnapshots(
      manager,
      this.outboxService,
      {
        checkoutId: checkout.id,
        buyerId: attempt.buyerId,
        paymentMethod: ORDER_PAYMENT_METHOD.PAYOS,
        paymentId: attempt.id,
        actorId: null,
        snapshots: attempt.orders,
        now,
      },
    );
    await this.coinService.consumeCheckoutCoins(
      manager,
      checkout.id,
      createdOrders,
      now,
    );
    checkout.status = CHECKOUT_STATUS.COMPLETED;
    await manager.save(checkout);
    await clearCheckoutCartItems(manager, attempt.buyerId, expectedIds);
  }

  private lockProducts(manager: EntityManager, checkout: Checkout) {
    return manager.find(Product, {
      where: { reservationId: checkout.id },
      order: { id: 'ASC' },
      lock: { mode: 'pessimistic_write' },
    });
  }

  private ownsProducts(
    checkout: Checkout,
    expectedIds: string[],
    products: Product[],
  ) {
    return (
      products.length === expectedIds.length &&
      expectedIds.every((productId) =>
        products.some(
          (product) =>
            product.id === productId &&
            product.status === ProductStatus.HELD &&
            product.reservationId === checkout.id,
        ),
      )
    );
  }
}
