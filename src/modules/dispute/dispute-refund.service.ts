import { ConflictException, Injectable, Logger } from '@nestjs/common';

import { DataSource, EntityManager } from 'typeorm';

import { BASIS_POINTS_SCALE } from '@/common/constants/money.constant';
import { restoreSpentCoins } from '@/modules/coins/coin.service';
import { allocateCoins } from '@/modules/coins/schemas/coin.schema';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { ORDER_PAYMENT_METHOD } from '@/modules/order/constants/order.constant';
import { Order } from '@/modules/order/entities';
import { resolveOrderHeldCredit } from '@/modules/order/order-funding.service';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { SHOP_LEDGER_ENTRY_TYPE } from '@/modules/shop-finance/constants/payout.constant';
import { ShopLedgerEntry } from '@/modules/shop-finance/entities/shop-ledger.entity';
import { WALLET_TRANSACTION_TYPE } from '@/modules/wallet/constants/wallet.constant';
import { WalletAccount, WalletTransaction } from '@/modules/wallet/entities';
import { walletBalanceSchema } from '@/modules/wallet/schemas/wallet.schema';

import {
  DISPUTE_DECISION_OUTCOME,
  DISPUTE_ISSUE_STATE,
  DISPUTE_POLICY,
  DISPUTE_RESPONSIBILITY,
  RETURN_STATE,
} from './constants/dispute.constant';
import { lockDecisionEntities } from './dispute-lock.helper';
import {
  assertDisputeParty,
  restoreDisputeCaseIfClear,
} from './dispute.service';
import { DisputeDecision } from './entities/dispute-decision.entity';
import { DisputeIssue } from './entities/dispute-issue.entity';
import { DisputeRefundCredit } from './entities/dispute-refund-credit.entity';
import { DisputeReturn } from './entities/dispute-return.entity';

export function refundAllocation(
  price: number,
  entitlement: number,
  basisPoints: number,
) {
  const amountsValid =
    [price, entitlement, basisPoints].every(Number.isSafeInteger) &&
    price > 0 &&
    entitlement > 0 &&
    entitlement <= price &&
    basisPoints >= 0 &&
    basisPoints <= BASIS_POINTS_SCALE;
  if (!amountsValid) throw new ConflictException('Invalid refund allocation');
  const fee = (remaining: number) =>
    Number(
      (BigInt(remaining) * BigInt(basisPoints)) / BigInt(BASIS_POINTS_SCALE),
    );
  const commissionReversed = fee(price) - fee(price - entitlement);
  return {
    amount: entitlement,
    commissionReversed,
    sellerDebit: entitlement - commissionReversed,
  };
}

function refundedItemCoins(
  order: Order,
  productId: string,
  price: number,
  entitlement: number,
) {
  const totalCoins = order.coinDiscount ?? 0;
  if (!totalCoins) return 0;
  const item = order.items.find((row) => row.productId === productId);
  const storedCoins = order.items.reduce(
    (sum, row) => sum + (row.coinDiscount ?? 0),
    0,
  );
  if (
    !item ||
    item.price !== price ||
    (storedCoins && storedCoins !== totalCoins)
  )
    throw new ConflictException(
      'Refund coin allocation requires reconciliation',
    );
  const itemCoins = storedCoins
    ? (item.coinDiscount ?? 0)
    : (allocateCoins(
        order.items.map((row) => ({ id: row.productId, amount: row.price })),
        totalCoins,
        false,
      ).get(productId) ?? 0);
  if (!Number.isSafeInteger(itemCoins) || itemCoins < 0 || itemCoins > price)
    throw new ConflictException('Invalid item coin allocation');
  return Number((BigInt(itemCoins) * BigInt(entitlement)) / BigInt(price));
}

export async function orderRefundDebit(
  manager: EntityManager,
  orderId: string,
  shopId: string,
) {
  const rows = await manager.find(DisputeRefundCredit, {
    where: { orderId, shopId },
  });
  return rows.reduce((sum, row) => sum + row.sellerDebit, 0);
}

export async function shopRefundDeductions(
  manager: EntityManager,
  shopId: string,
) {
  const [row] = await manager.query(
    `
    SELECT COALESCE(SUM(CASE WHEN entry.id IS NOT NULL THEN refund."sellerDebit" ELSE 0 END),0) AS funded,
      COALESCE(SUM(CASE WHEN release.id IS NOT NULL THEN refund."sellerDebit" ELSE 0 END),0) AS settled,
      0 AS receivable
    FROM dispute_refund_credits refund
    LEFT JOIN shop_ledger_entries entry ON entry."orderId"=refund."orderId" AND entry."shopId"=refund."shopId" AND entry.type NOT IN ($2, $3)
    LEFT JOIN shop_settlements release ON release."orderId"=refund."orderId" AND release."shopId"=refund."shopId"
    WHERE refund."shopId"=$1`,
    [
      shopId,
      SHOP_LEDGER_ENTRY_TYPE.COD_SHIPPING_DEBIT,
      SHOP_LEDGER_ENTRY_TYPE.RETURN_SHIPPING_DEBIT,
    ],
  );
  return {
    funded: Number(row.funded),
    settled: Number(row.settled),
    receivable: Number(row.receivable),
  };
}

export async function refundFunding(manager: EntityManager, order: Order) {
  if (
    await manager.existsBy(WalletTransaction, {
      orderId: order.id,
      type: WALLET_TRANSACTION_TYPE.CREDIT,
    })
  )
    return null;
  const shipment = await manager.findOneBy(Shipment, { orderId: order.id });
  if (!shipment) return null;
  if (
    order.paymentMethod === ORDER_PAYMENT_METHOD.PAYOS ||
    order.paymentMethod === ORDER_PAYMENT_METHOD.WALLET ||
    order.paymentMethod === ORDER_PAYMENT_METHOD.COD
  ) {
    return resolveOrderHeldCredit(manager, order, shipment);
  }
  return null;
}

@Injectable()
export class DisputeRefundService {
  private readonly logger = new Logger(DisputeRefundService.name);
  private cursor: string | undefined;

  constructor(
    private readonly db: DataSource,
    private readonly outboxService: OutboxService,
  ) {}

  async view(userId: string, decisionId: string, admin = false) {
    const manager = this.db.manager;
    const decision = await manager.findOneOrFail(DisputeDecision, {
      where: { id: decisionId },
      relations: { issue: { case: { order: true } } },
    });
    const { issue } = decision;
    const { order } = issue.case;
    if (!admin) {
      await assertDisputeParty(manager, userId, order.id, order);
    }
    const entitlement = decision.finalRefundAmount ?? decision.refundAmount;
    const approved = entitlement
      ? refundAllocation(
          decision.itemPrice,
          entitlement,
          order.commissionBasisPoints,
        )
      : null;
    const [returnCase, credit] = await Promise.all([
      manager.findOneBy(DisputeReturn, { decisionId }),
      manager.findOneBy(DisputeRefundCredit, { decisionId }),
    ]);
    return {
      decisionId,
      issueStatus: issue.status,
      finalRefundAmount: decision.finalRefundAmount,
      approvedSellerDebit: approved?.sellerDebit ?? null,
      returnCase,
      credit,
    };
  }

  async execute(decisionId: string) {
    return this.db.transaction((manager) =>
      this.executeInTransaction(manager, decisionId, new Date()),
    );
  }

  async executeInTransaction(
    manager: EntityManager,
    decisionId: string,
    now: Date,
  ): Promise<DisputeRefundCredit | null> {
    const locked = await lockDecisionEntities(manager, decisionId);
    if (!locked) return null;
    const { row, order, issue, decision } = locked;
    const existing = await manager.findOneBy(DisputeRefundCredit, {
      decisionId,
    });
    if (existing) return existing;
    if (
      !decision.finalizedAt ||
      !decision.finalOutcome ||
      decision.finalOutcome === DISPUTE_DECISION_OUTCOME.REJECT_CLAIM ||
      !decision.finalRefundAmount
    ) {
      return null;
    }
    if (issue.status !== DISPUTE_ISSUE_STATE.AWAITING_EXECUTION) return null;

    if (
      decision.finalOutcome === DISPUTE_DECISION_OUTCOME.REQUIRE_RETURN &&
      !(await this.isReturnReady(manager, decisionId, issue, now))
    )
      return null;

    const funding = await refundFunding(manager, order);
    if (!funding) return null;

    const allocation = refundAllocation(
      decision.itemPrice,
      decision.finalRefundAmount,
      order.commissionBasisPoints,
    );
    const coinAmount = refundedItemCoins(
      order,
      issue.productId,
      decision.itemPrice,
      allocation.amount,
    );
    const walletAmount = allocation.amount - coinAmount;

    const credit = await manager.save(
      DisputeRefundCredit,
      manager.create(DisputeRefundCredit, {
        decisionId: decision.id,
        orderId: order.id,
        buyerId: order.buyerId,
        shopId: order.shopId,
        ...allocation,
        coinAmount,
        createdAt: now,
      }),
    );

    if (walletAmount > 0) {
      await this.creditBuyerWallet(manager, order.buyerId, walletAmount);
    }
    await restoreSpentCoins(manager, order.buyerId, coinAmount);

    if (
      decision.finalOutcome === DISPUTE_DECISION_OUTCOME.REQUIRE_RETURN &&
      decision.responsibility === DISPUTE_RESPONSIBILITY.SELLER &&
      order.shippingFee > 0
    ) {
      const existingReturnDebit = await manager.existsBy(ShopLedgerEntry, {
        orderId: order.id,
        type: SHOP_LEDGER_ENTRY_TYPE.RETURN_SHIPPING_DEBIT,
      });
      if (!existingReturnDebit) {
        await manager.save(
          ShopLedgerEntry,
          manager.create(ShopLedgerEntry, {
            shopId: order.shopId,
            orderId: order.id,
            collectionId: null,
            type: SHOP_LEDGER_ENTRY_TYPE.RETURN_SHIPPING_DEBIT,
            amount: order.shippingFee,
            actorId: decision.finalActorId ?? decision.actorId,
          }),
        );
      }
    }

    issue.status = DISPUTE_ISSUE_STATE.RESOLVED_REFUND;
    await manager.save(issue);
    await this.outboxService.record(manager, {
      eventType: EVENT_TYPES.DISPUTE_UPDATED,
      resourceId: row.id,
      payload: {
        disputeCaseId: row.id,
        orderId: order.id,
        buyerId: order.buyerId,
        shopId: order.shopId,
        event: `refunded:${credit.id}`,
        includeAdmins: false,
        sendEmail: true,
      },
    });
    await restoreDisputeCaseIfClear(manager, issue.caseId);
    return credit;
  }

  private async isReturnReady(
    manager: EntityManager,
    decisionId: string,
    issue: DisputeIssue,
    now: Date,
  ) {
    const returnCase = await manager.findOneBy(DisputeReturn, { decisionId });
    if (!returnCase) return false;
    if (
      returnCase.state === RETURN_STATE.AWAITING_HANDOVER &&
      !returnCase.handoverAt &&
      returnCase.handoverBy &&
      now > returnCase.handoverBy
    ) {
      returnCase.state = RETURN_STATE.EXPIRED;
      await manager.save(returnCase);
    }
    if (returnCase.state === RETURN_STATE.EXPIRED) {
      issue.status = DISPUTE_ISSUE_STATE.RESOLVED_NO_REFUND;
      await manager.save(issue);
      await restoreDisputeCaseIfClear(manager, issue.caseId);
    }
    return returnCase.state === RETURN_STATE.READY;
  }

  private async creditBuyerWallet(
    manager: EntityManager,
    userId: string,
    amount: number,
  ) {
    await manager
      .createQueryBuilder()
      .insert()
      .into(WalletAccount)
      .values({ userId })
      .orIgnore()
      .execute();
    const account = await manager.findOneOrFail(WalletAccount, {
      where: { userId },
      lock: { mode: 'pessimistic_write' },
    });
    const balance = account.balance + amount;
    if (!walletBalanceSchema.safeParse(balance).success) {
      throw new ConflictException('Wallet refund exceeds safe balance');
    }
    account.balance = balance;
    await manager.save(account);
  }

  async run() {
    const query = this.db.manager
      .createQueryBuilder(DisputeDecision, 'decision')
      .innerJoin(DisputeIssue, 'issue', 'issue.id = decision.issueId')
      .leftJoin(DisputeReturn, 'ret', 'ret.decisionId = decision.id')
      .where('issue.status = :status', {
        status: DISPUTE_ISSUE_STATE.AWAITING_EXECUTION,
      })
      .andWhere('decision.finalizedAt IS NOT NULL')
      .andWhere(
        '(decision.finalOutcome != :requireReturn OR ret.state IN (:...returnStates))',
        {
          requireReturn: DISPUTE_DECISION_OUTCOME.REQUIRE_RETURN,
          returnStates: [RETURN_STATE.READY, RETURN_STATE.EXPIRED],
        },
      )
      .select('decision.id', 'id')
      .orderBy('decision.id', 'ASC')
      .limit(DISPUTE_POLICY.BATCH_SIZE);

    if (this.cursor) {
      query.andWhere('decision.id > :cursor', { cursor: this.cursor });
    }
    const rows = await query.getRawMany<{ id: string }>();

    for (const row of rows) {
      this.cursor = row.id;
      try {
        await this.execute(row.id);
      } catch (error) {
        this.logger.error({
          decisionId: row.id,
          message:
            error instanceof Error ? error.message : 'Refund execution failed',
        });
      }
    }
    if (rows.length < DISPUTE_POLICY.BATCH_SIZE) this.cursor = undefined;
  }
}
