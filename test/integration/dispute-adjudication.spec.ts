import { randomUUID } from 'node:crypto';

import ms from 'ms';

import { ShippingService } from '@/infrastructure/shipping';
import { StorageService } from '@/infrastructure/storage';
import { CodReceipt } from '@/modules/cod/entities/cod-receipt.entity';
import { DisputeAdjudicationService } from '@/modules/dispute/dispute-adjudication.service';
import { DisputeRefundService } from '@/modules/dispute/dispute-refund.service';
import { DisputeReturnService } from '@/modules/dispute/dispute-return.service';
import { DisputeService } from '@/modules/dispute/dispute.service';
import { DisputeCase } from '@/modules/dispute/entities/dispute-case.entity';
import { DisputeIssue } from '@/modules/dispute/entities/dispute-issue.entity';
import { DisputeReturn } from '@/modules/dispute/entities/dispute-return.entity';
import { OutboxService } from '@/modules/event/outbox.service';
import { MediaService } from '@/modules/media/media.service';
import { ORDER_STATUS } from '@/modules/order/constants/order.constant';
import { Order } from '@/modules/order/entities';
import {
  OrderFundingService,
  reconciliationMoney,
} from '@/modules/order/order-funding.service';
import { OrderSettlementService } from '@/modules/order/order-settlement.service';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { SHOP_LEDGER_ENTRY_TYPE } from '@/modules/shop-finance/constants/payout.constant';
import { ShopLedgerEntry } from '@/modules/shop-finance/entities/shop-ledger.entity';
import { ShopSettlement } from '@/modules/shop-finance/entities/shop-settlement.entity';
import { WALLET_TRANSACTION_TYPE } from '@/modules/wallet/constants/wallet.constant';
import { WalletAccount, WalletTransaction } from '@/modules/wallet/entities';

import { adjudicationFixture } from '../support/adjudication-fixture';
import { createTestDatabase, type TestDatabase } from '../support/database';

describe('Admin adjudication and 3-5 business day SLA (PostgreSQL)', () => {
  let database: TestDatabase;
  let adjudication: DisputeAdjudicationService;
  let disputes: DisputeService;
  let returns: DisputeReturnService;

  beforeAll(async () => {
    database = await createTestDatabase();
    const outbox = new OutboxService();
    const refunds = new DisputeRefundService(database.dataSource, outbox);
    returns = new DisputeReturnService(
      database.dataSource,
      {} as ShippingService,
      refunds,
    );
    const funding = new OrderFundingService();
    const settlement = new OrderSettlementService(
      database.dataSource,
      funding,
      outbox,
    );
    adjudication = new DisputeAdjudicationService(
      database.dataSource,
      refunds,
      returns,
      outbox,
      {} as never,
      settlement,
    );
    disputes = new DisputeService(
      database.dataSource,
      {} as StorageService,
      {} as MediaService,
      outbox,
    );
  });

  afterAll(async () => database?.destroy());

  it('extends 3-day SLA once to the 5-business-day ceiling', async () => {
    const f = await adjudicationFixture(database.dataSource);
    await database.dataSource.getRepository(DisputeIssue).update(f.issue.id, {
      maxReviewDueAt: new Date(Date.now() + ms('2d')),
    });
    const extended = await adjudication.extend(f.admin.id, f.issue.id, {
      reason: 'Cross-checking carrier weight record',
    });
    expect(extended.extendedAt).toBeInstanceOf(Date);
    await expect(
      adjudication.extend(f.admin.id, f.issue.id, {
        reason: 'Second extension attempt',
      }),
    ).rejects.toThrow('already extended');
  });

  it('allows immediate decision once seller replies, otherwise waits seller response deadline', async () => {
    const f = await adjudicationFixture(database.dataSource);
    await database.dataSource.getRepository(DisputeIssue).update(f.issue.id, {
      sellerRespondBy: new Date(Date.now() + ms('12h')),
    });
    await expect(
      adjudication.decide(f.admin.id, f.issue.id, {
        outcome: 'REQUIRE_RETURN',
        responsibility: 'SELLER',
        reason: 'Wrong item sent',
      }),
    ).rejects.toThrow('Seller response window');

    await disputes.reply(f.owner.id, f.issue.id, {
      text: 'Confirmed mix-up at warehouse',
      mediaIds: [],
    });
    const decision = await adjudication.decide(f.admin.id, f.issue.id, {
      outcome: 'REQUIRE_RETURN',
      responsibility: 'SELLER',
      reason: 'Wrong item confirmed by seller',
    });
    expect(decision.outcome).toBe('REQUIRE_RETURN');
    expect(decision.refundAmount).toBe(100001);
    expect(decision.appealUntil).toBeInstanceOf(Date);
    expect(
      await database.dataSource
        .getRepository(WalletTransaction)
        .countBy({ type: WALLET_TRANSACTION_TYPE.CREDIT }),
    ).toBe(0);
  });

  it('supports partial keep-refund agreement and blocks duplicate initial decisions', async () => {
    const f = await adjudicationFixture(database.dataSource);
    const decision = await adjudication.decide(f.admin.id, f.issue.id, {
      outcome: 'UPHOLD_CLAIM',
      responsibility: 'SELLER',
      reason: 'Minor defect partial keep-refund',
      refundAmount: 40000,
    });
    expect(decision.refundAmount).toBe(40000);
    await expect(
      adjudication.decide(f.admin.id, f.issue.id, {
        outcome: 'REJECT_CLAIM',
        responsibility: 'UNDETERMINED',
        reason: 'Duplicate attempt',
      }),
    ).rejects.toThrow('already recorded');
    await expect(
      disputes.reply(f.buyer.id, f.issue.id, {
        text: 'Reply after decision',
        mediaIds: [],
      }),
    ).rejects.toThrow('not active');
  });

  it('allows buyer to withdraw an active dispute and settles order immediately', async () => {
    const f = await adjudicationFixture(database.dataSource);
    await database.dataSource.getRepository(Shipment).save({
      orderId: f.order.id,
      state: 'BOOKED',
      orderCode: randomUUID(),
      payload: {},
      input: {} as Shipment['input'],
      quotedParcel: {} as Shipment['quotedParcel'],
      codAmount: f.order.total,
      providerStatus: 'delivered',
      deliveredAt: new Date(),
      codCollectedAt: new Date(),
      carrierTransferredAt: new Date(),
    });
    await database.dataSource.getRepository(ShopLedgerEntry).save({
      orderId: f.order.id,
      shopId: f.shop.id,
      type: SHOP_LEDGER_ENTRY_TYPE.COD_FUNDED_HELD,
      amount: reconciliationMoney(f.order).sellerNet,
    });
    await database.dataSource.getRepository(CodReceipt).save({
      orderId: f.order.id,
      cashAmount: f.order.total,
      feeDeducted: 0,
      bankReference: 'REM-WITHDRAW-1',
      evidence: 'test',
      actorId: f.admin.id,
    });
    await expect(
      adjudication.withdraw(f.owner.id, f.issue.id, {}),
    ).rejects.toThrow('Only the buyer');

    const withdrawn = await adjudication.withdraw(f.buyer.id, f.issue.id, {
      reason: 'Opened by mistake',
    });
    expect(withdrawn.status).toBe('RESOLVED_NO_REFUND');

    const disputeCase = await database.dataSource
      .getRepository(DisputeCase)
      .findOneByOrFail({ id: f.issue.caseId });
    expect(disputeCase.state).toBe('CLOSED');

    const order = await database.dataSource
      .getRepository(Order)
      .findOneByOrFail({ id: f.order.id });
    expect(order.status).toBe(ORDER_STATUS.COMPLETED);

    const release = await database.dataSource
      .getRepository(ShopSettlement)
      .findOneBy({ orderId: f.order.id });
    expect(release?.amount).toBe(reconciliationMoney(f.order).sellerNet);
  });

  it('allows seller to accept an active dispute and refund buyer immediately', async () => {
    const f = await adjudicationFixture(database.dataSource);
    await database.dataSource.getRepository(Shipment).save({
      orderId: f.order.id,
      state: 'BOOKED',
      orderCode: randomUUID(),
      payload: {},
      input: {} as Shipment['input'],
      quotedParcel: {} as Shipment['quotedParcel'],
      codAmount: f.order.total,
      providerStatus: 'delivered',
      codCollectedAt: new Date(),
      carrierTransferredAt: new Date(),
    });
    await database.dataSource.getRepository(ShopLedgerEntry).save({
      orderId: f.order.id,
      shopId: f.shop.id,
      type: SHOP_LEDGER_ENTRY_TYPE.COD_FUNDED_HELD,
      amount: reconciliationMoney(f.order).sellerNet,
    });
    await expect(
      adjudication.sellerAccept(f.buyer.id, f.issue.id, {}),
    ).rejects.toThrow('Only the shop');

    const decision = await adjudication.sellerAccept(f.owner.id, f.issue.id, {
      reason: 'Confirmed defect, full refund approved',
    });
    expect(decision.outcome).toBe('UPHOLD_CLAIM');
    expect(decision.finalOutcome).toBe('UPHOLD_CLAIM');
    expect(decision.finalizedAt).toBeInstanceOf(Date);
    expect(decision.finalRefundAmount).toBe(100001);

    const issue = await database.dataSource
      .getRepository(DisputeIssue)
      .findOneByOrFail({ id: f.issue.id });
    expect(issue.status).toBe('RESOLVED_REFUND');

    const disputeCase = await database.dataSource
      .getRepository(DisputeCase)
      .findOneByOrFail({ id: f.issue.caseId });
    expect(disputeCase.state).toBe('CLOSED');

    const wallet = await database.dataSource
      .getRepository(WalletAccount)
      .findOneByOrFail({ userId: f.buyer.id });
    expect(wallet.balance).toBeGreaterThanOrEqual(100001);
  });

  it('auto-issues return label on sellerAccept(requireReturn) and refunds on carrier delivered webhook', async () => {
    const f = await adjudicationFixture(database.dataSource);
    await database.dataSource.getRepository(Shipment).save({
      orderId: f.order.id,
      state: 'BOOKED',
      orderCode: randomUUID(),
      payload: {},
      input: {} as Shipment['input'],
      quotedParcel: {} as Shipment['quotedParcel'],
      codAmount: f.order.total,
      providerStatus: 'delivered',
      codCollectedAt: new Date(),
      carrierTransferredAt: new Date(),
    });
    await database.dataSource.getRepository(ShopLedgerEntry).save({
      orderId: f.order.id,
      shopId: f.shop.id,
      type: SHOP_LEDGER_ENTRY_TYPE.COD_FUNDED_HELD,
      amount: reconciliationMoney(f.order).sellerNet,
    });

    const decision = await adjudication.sellerAccept(f.owner.id, f.issue.id, {
      requireReturn: true,
    });
    expect(decision.outcome).toBe('REQUIRE_RETURN');
    expect(decision.finalOutcome).toBe('REQUIRE_RETURN');

    const ret = await database.dataSource
      .getRepository(DisputeReturn)
      .findOneByOrFail({ decisionId: decision.id });
    expect(ret.state).toBe('AWAITING_HANDOVER');
    expect(ret.labelCode).toMatch(/^RET-/);

    const synced = await returns.simulateWebhookByLabel(
      ret.labelCode!,
      'delivered',
    );
    expect(synced).toBe(true);

    const updatedReturn = await database.dataSource
      .getRepository(DisputeReturn)
      .findOneByOrFail({ id: ret.id });
    expect(updatedReturn.state).toBe('READY');

    const issue = await database.dataSource
      .getRepository(DisputeIssue)
      .findOneByOrFail({ id: f.issue.id });
    expect(issue.status).toBe('RESOLVED_REFUND');

    const returnDebit = await database.dataSource
      .getRepository(ShopLedgerEntry)
      .findOneByOrFail({
        orderId: f.order.id,
        type: SHOP_LEDGER_ENTRY_TYPE.RETURN_SHIPPING_DEBIT,
      });
    expect(returnDebit.amount).toBe(f.order.shippingFee);
  });
});
