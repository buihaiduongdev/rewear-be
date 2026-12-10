import type { EntityManager } from 'typeorm';

import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import type { OutboxService } from '@/modules/event/outbox.service';

import { Order, OrderEvent } from './entities';

export async function recordOrderEvent(
  manager: EntityManager,
  outboxService: OutboxService,
  input: {
    orderId: string;
    order?: Pick<Order, 'id' | 'buyerId' | 'shopId'>;
    action: OrderEvent['action'];
    actorId: string | null;
    reason?: string | null;
    now: Date;
  },
) {
  const event = await manager.save(
    OrderEvent,
    manager.create(OrderEvent, {
      orderId: input.orderId,
      action: input.action,
      actorId: input.actorId,
      reason: input.reason ?? null,
      createdAt: input.now,
    }),
  );
  const order =
    input.order ??
    (await manager.findOne(Order, {
      where: { id: input.orderId },
      select: { id: true, buyerId: true, shopId: true },
    }));
  if (order) {
    await outboxService.record(manager, {
      eventType: EVENT_TYPES.ORDER_UPDATED,
      resourceId: order.id,
      payload: {
        orderId: order.id,
        orderEventId: event.id,
        buyerId: order.buyerId,
        shopId: order.shopId,
        action: event.action,
      },
    });
  }
}
