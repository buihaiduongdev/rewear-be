import type { EntityManager } from 'typeorm';

import { Order } from '@/modules/order/entities';

import { DisputeCase } from './entities/dispute-case.entity';
import { DisputeDecision } from './entities/dispute-decision.entity';
import { DisputeIssue } from './entities/dispute-issue.entity';

export async function lockOrderAndIssue(
  manager: EntityManager,
  issueId: string,
) {
  const row = await manager
    .createQueryBuilder(DisputeCase, 'c')
    .innerJoin(DisputeIssue, 'i', 'i.caseId = c.id AND i.id = :issueId', {
      issueId,
    })
    .getOneOrFail();
  const order = await manager.findOneOrFail(Order, {
    where: { id: row.orderId },
    lock: { mode: 'pessimistic_write' },
  });
  const issue = await manager.findOneOrFail(DisputeIssue, {
    where: { id: issueId },
    lock: { mode: 'pessimistic_write' },
  });
  return { row, order, issue };
}

export async function lockDecisionEntities(
  manager: EntityManager,
  decisionId: string,
) {
  const meta = await manager
    .createQueryBuilder(DisputeCase, 'c')
    .innerJoin(DisputeIssue, 'i', 'i.caseId = c.id')
    .innerJoin(
      DisputeDecision,
      'd',
      'd.issueId = i.id AND d.id = :decisionId',
      { decisionId },
    )
    .select('c.id', 'caseId')
    .addSelect('c.orderId', 'orderId')
    .addSelect('c.buyerId', 'buyerId')
    .addSelect('c.shopId', 'shopId')
    .addSelect('i.id', 'issueId')
    .getRawOne<{
      caseId: string;
      orderId: string;
      buyerId: string;
      shopId: string;
      issueId: string;
    }>();
  if (!meta) {
    await manager.findOneByOrFail(DisputeDecision, { id: decisionId });
    return null;
  }
  const order = await manager.findOneOrFail(Order, {
    where: { id: meta.orderId },
    lock: { mode: 'pessimistic_write' },
  });
  const issue = await manager.findOneOrFail(DisputeIssue, {
    where: { id: meta.issueId },
    lock: { mode: 'pessimistic_write' },
  });
  const decision = await manager.findOneOrFail(DisputeDecision, {
    where: { id: decisionId },
    lock: { mode: 'pessimistic_write' },
  });
  const row = manager.create(DisputeCase, {
    id: meta.caseId,
    orderId: meta.orderId,
    buyerId: meta.buyerId,
    shopId: meta.shopId,
  });
  return { row, order, issue, decision };
}
