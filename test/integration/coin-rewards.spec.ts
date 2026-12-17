import { randomUUID } from 'node:crypto';

import ms from 'ms';

import { CoinRewardService } from '@/modules/coins/coin-reward.service';
import { CoinService } from '@/modules/coins/coin.service';
import { COIN_TRANSACTION_TYPE } from '@/modules/coins/constants/coin.constant';
import { CoinAccount, CoinTransaction } from '@/modules/coins/entities';
import { refundFunding } from '@/modules/dispute/dispute-refund.service';
import { DisputeDecision } from '@/modules/dispute/entities/dispute-decision.entity';
import { DisputeIssue } from '@/modules/dispute/entities/dispute-issue.entity';
import { DisputeRefundCredit } from '@/modules/dispute/entities/dispute-refund-credit.entity';
import { Order } from '@/modules/order/entities';
import { OrderDeliveryVerification } from '@/modules/order/entities/order-delivery-verification.entity';
import { OrderFundingService } from '@/modules/order/order-funding.service';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';

import { adjudicationFixture } from '../support/adjudication-fixture';
import { createTestDatabase, type TestDatabase } from '../support/database';

describe('Verified purchase coin rewards (PostgreSQL)', () => {
  let database: TestDatabase;
  beforeAll(async () => {
    database = await createTestDatabase();
  });
  afterAll(async () => database?.destroy());

  async function fixture(discount = 0) {
    const db = database.dataSource;
    const f = await adjudicationFixture(db);
    if (discount) {
      f.order.coinDiscount = discount;
      f.order.total -= discount;
      f.order.items = f.order.items.map((item) => ({
        ...item,
        coinDiscount: discount,
      }));
      await db.getRepository(Order).save(f.order);
      const coins = new CoinService(db);
      await db.transaction(async (manager) => {
        const now = new Date();
        const checkout = {
          id: randomUUID(),
          buyerId: f.buyer.id,
          expiresAt: new Date(now.getTime() + ms('10m')),
          coinDiscount: 0,
          subtotal: f.order.subtotal,
        };
        await manager.save(
          CoinAccount,
          manager.create(CoinAccount, {
            userId: f.buyer.id,
            balance: discount,
          }),
        );
        await coins.reserveCheckoutCoins(manager, checkout, discount, now);
        checkout.coinDiscount = discount;
        await coins.recordOrderDebits(manager, checkout, [f.order]);
      });
    }
    await db
      .getRepository(DisputeIssue)
      .update(f.issue.id, { status: 'RESOLVED_NO_REFUND' });
    const deliveredAt = new Date(Date.now() - ms('4d'));
    const disputeDeadlineAt = new Date(deliveredAt.getTime() + ms('72h'));
    await db.getRepository(Order).update(f.order.id, {
      status: 'completed',
      deliveryVerifiedAt: deliveredAt,
      disputeDeadlineAt,
    });
    await db.getRepository(OrderDeliveryVerification).save({
      orderId: f.order.id,
      deliveredAt,
      disputeDeadlineAt,
      actorId: f.admin.id,
      reason: 'Verified delivery',
      evidence: 'signed proof',
    });
    const shipment = await db.getRepository(Shipment).save({
      orderId: f.order.id,
      state: 'BOOKED',
      orderCode: randomUUID(),
      payload: {},
      input: {} as Shipment['input'],
      quotedParcel: {} as Shipment['quotedParcel'],
      codAmount: f.order.total,
      providerStatus: 'delivered',
    });
    return {
      ...f,
      db,
      deliveredAt,
      shipment,
      service: new CoinRewardService(db, new CoinService(db)),
    };
  }

  it('burns COD coins on collection and funds gross seller value using net cash plus proved subsidy', async () => {
    const f = await fixture(10000);
    expect(await f.service.evaluate(f.order.id)).toMatchObject({
      amount: 450,
    });
    const order = await f.db
      .getRepository(Order)
      .findOneByOrFail({ id: f.order.id });
    const funding = await f.db.transaction((manager) =>
      new OrderFundingService().heldCredit(manager, order, f.shipment),
    );
    expect(funding).toMatchObject({ amount: 97001 });
    expect(
      await f.db.transaction((manager) => refundFunding(manager, order)),
    ).toMatchObject({ type: 'COD_FUNDED_HELD', amount: 97001 });
  });

  it('rewards once after verified 72h via evaluateDue and concurrent evaluate without waiting COD remittance', async () => {
    const f = await fixture();
    await f.service.evaluateDue();
    await Promise.all([
      f.service.evaluate(f.order.id),
      f.service.evaluate(f.order.id),
    ]);
    const reward = await f.db.getRepository(CoinTransaction).findOneByOrFail({
      orderId: f.order.id,
      type: COIN_TRANSACTION_TYPE.REWARD,
    });
    expect(reward).toMatchObject({
      amount: 500,
    });
    expect(
      await f.db
        .getRepository(CoinAccount)
        .findOneByOrFail({ userId: f.buyer.id }),
    ).toMatchObject({ balance: 500 });
    expect(
      await f.db.getRepository(CoinTransaction).countBy({
        orderId: f.order.id,
        type: COIN_TRANSACTION_TYPE.REWARD,
      }),
    ).toBe(1);
  });

  it('skips non-completed orders and grants once the order is COMPLETED', async () => {
    const f = await fixture();
    await f.db.getRepository(Order).update(f.order.id, { status: 'delivered' });
    expect(await f.service.evaluate(f.order.id)).toBeNull();
    await f.db.getRepository(Order).update(f.order.id, { status: 'completed' });
    expect(await f.service.evaluate(f.order.id)).toMatchObject({
      amount: 500,
    });
    expect(
      await f.db
        .getRepository(CoinAccount)
        .findOneByOrFail({ userId: f.buyer.id }),
    ).toMatchObject({ balance: 500 });
  });

  it('waits for the full verified window and for pending disputes to close', async () => {
    const f = await fixture();
    const deadline = new Date(f.deliveredAt.getTime() + ms('72h'));
    await f.db.getRepository(Order).update(f.order.id, {
      disputeDeadlineAt: new Date(Date.now() + ms('1h')),
    });
    expect(await f.service.evaluate(f.order.id)).toBeNull();
    await f.db.getRepository(Order).update(f.order.id, {
      disputeDeadlineAt: deadline,
    });
    await f.db.getRepository(DisputeIssue).update(f.issue.id, {
      status: 'AWAITING_EXECUTION',
    });
    expect(await f.service.evaluate(f.order.id)).toBeNull();
    await f.db.getRepository(DisputeIssue).update(f.issue.id, {
      status: 'RESOLVED_NO_REFUND',
    });
    expect(await f.service.evaluate(f.order.id)).toMatchObject({
      amount: 500,
    });
  });

  it('subtracts confirmed dispute refunds from reward calculation and stays idempotent', async () => {
    const f = await fixture();
    const now = new Date();
    const decision = await f.db.getRepository(DisputeDecision).save({
      issueId: f.issue.id,
      actorId: f.admin.id,
      outcome: 'UPHOLD_CLAIM',
      responsibility: 'SELLER',
      reason: 'Confirmed item refund',
      itemPrice: f.order.subtotal,
      refundAmount: 40000,
      decidedAt: now,
      appealUntil: now,
      finalizedAt: now,
      finalOutcome: 'UPHOLD_CLAIM',
      finalRefundAmount: 40000,
      finalReason: 'Confirmed item refund',
      finalActorId: null,
    });
    await f.db.getRepository(DisputeRefundCredit).save({
      decisionId: decision.id,
      orderId: f.order.id,
      buyerId: f.buyer.id,
      shopId: f.shop.id,
      amount: 40000,
      commissionReversed: 1200,
      sellerDebit: 38800,
    });

    expect(await f.service.evaluate(f.order.id)).toMatchObject({
      amount: 300,
    });
    expect(await f.service.evaluate(f.order.id)).toMatchObject({
      amount: 300,
    });
    expect(
      await f.db
        .getRepository(CoinAccount)
        .findOneByOrFail({ userId: f.buyer.id }),
    ).toMatchObject({ balance: 300 });
  });
});
