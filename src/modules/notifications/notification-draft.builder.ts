import { match } from 'ts-pattern';
import type { EntityManager } from 'typeorm';

import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { ShopMemberRoleAssignment } from '@/modules/authorization/entities/shop-member-role-assignment.entity';
import { ShopRolePermission } from '@/modules/authorization/entities/shop-role-permission.entity';
import { ShopRole } from '@/modules/authorization/entities/shop-role.entity';
import {
  EVENT_TYPES,
  type TEventType,
} from '@/modules/event/constants/event-type.constant';
import type { TOutboxEventPayloadMap } from '@/modules/event/types/outbox-event.type';
import { ORDER_EVENT_ACTION } from '@/modules/order/constants/order.constant';
import { Order } from '@/modules/order/entities';
import { ShopMember } from '@/modules/shop/entities';
import { ShopMemberRole } from '@/modules/shop/enums';
import { User } from '@/modules/user/entities';
import { UserRole, UserStatus } from '@/modules/user/enums';

import { NOTIFICATION_MESSAGES } from './constants/notification-messages.constant';

export type TDomainEventJobData<K extends TEventType = TEventType> = {
  [E in K]: {
    eventId: string;
    eventType: E;
    resourceId: string;
    payload: TOutboxEventPayloadMap[E];
  };
}[K];

export type TNotificationDraft = {
  recipientId: string;
  type: string;
  title: string;
  body: string;
  entityType: string;
  entityId: string;
  sendEmail?: boolean;
};

const ORDER_ACTION_LABELS: Record<string, string> = {
  [ORDER_EVENT_ACTION.ACCEPTED]: 'Order confirmed',
  [ORDER_EVENT_ACTION.REJECTED]: 'Order rejected',
  [ORDER_EVENT_ACTION.EXPIRED]: 'Order expired',
  [ORDER_EVENT_ACTION.BUYER_CANCELLED]: 'Order cancelled',
  [ORDER_EVENT_ACTION.CANCEL_APPROVED]: 'Cancellation approved',
  [ORDER_EVENT_ACTION.SHIPPING]: 'Order shipped',
  [ORDER_EVENT_ACTION.DELIVERED]: 'Order delivered',
  [ORDER_EVENT_ACTION.DELIVERY_VERIFIED]: 'Delivery verified',
  [ORDER_EVENT_ACTION.RECEIPT_CONFIRMED]: 'Receipt confirmed',
  [ORDER_EVENT_ACTION.SETTLED]: 'Payout settled',
  [ORDER_EVENT_ACTION.COMPLETED]: 'Order completed',
  [ORDER_EVENT_ACTION.RETURNING]: 'Parcel returning',
  [ORDER_EVENT_ACTION.RETURN_INSPECTED]: 'Return inspected',
  [ORDER_EVENT_ACTION.CANCEL_REQUESTED]: 'Cancellation requested',
  [ORDER_EVENT_ACTION.CANCEL_DECISION]: 'Cancellation updated',
  [ORDER_EVENT_ACTION.CANCEL_REVIEW_REQUESTED]: 'Cancel review requested',
  [ORDER_EVENT_ACTION.CANCEL_REVIEW_DECIDED]: 'Cancel review decided',
};

function formatVnd(amount: number): string {
  return `${amount.toLocaleString('en-US')}₫`;
}

export async function buildNotificationDrafts(
  manager: EntityManager,
  data: TDomainEventJobData,
): Promise<TNotificationDraft[]> {
  return (
    match(data)
      .returnType<Promise<TNotificationDraft[]> | TNotificationDraft[]>()
      .with({ eventType: EVENT_TYPES.ORDER_CREATED }, async ({ payload }) => {
        const [shopUsers, order] = await Promise.all([
          resolveShopRecipients(
            manager,
            payload.shopId,
            SHOP_PERMISSIONS.ORDER_VIEW,
          ),
          manager.findOne(Order, {
            where: { id: payload.orderId },
            select: { id: true, orderCode: true, shopName: true, total: true },
          }),
        ]);
        const filteredShopUsers = shopUsers.filter(
          (id) => id !== payload.buyerId,
        );
        const fallback = NOTIFICATION_MESSAGES[EVENT_TYPES.ORDER_CREATED];
        const buyerMessage = order
          ? {
              title: `Order placed · ${order.orderCode}`,
              body: `Your order ${order.orderCode} from ${order.shopName} (${formatVnd(order.total)}) has been created. Open the order to view details and confirmation deadline.`,
            }
          : fallback;
        const sellerMessage = order
          ? {
              title: `New order · ${order.orderCode}`,
              body: `New order ${order.orderCode} (${formatVnd(order.total)}) is awaiting your confirmation. Open the order to accept and prepare for shipment.`,
            }
          : fallback;
        const drafts: TNotificationDraft[] = [
          {
            recipientId: payload.buyerId,
            type: EVENT_TYPES.ORDER_CREATED,
            ...buyerMessage,
            entityType: 'order',
            entityId: payload.orderId,
            sendEmail: true,
          },
          ...filteredShopUsers.map((recipientId) => ({
            recipientId,
            type: EVENT_TYPES.ORDER_CREATED,
            ...sellerMessage,
            entityType: 'seller_order',
            entityId: payload.orderId,
            sendEmail: true,
          })),
        ];
        return drafts;
      })
      .with({ eventType: EVENT_TYPES.ORDER_UPDATED }, async ({ payload }) => {
        const isInitial = (
          [
            ORDER_EVENT_ACTION.PAID,
            ORDER_EVENT_ACTION.PLACED,
          ] as readonly string[]
        ).includes(payload.action);
        if (isInitial) {
          return [];
        }
        const [shopUsers, order] = await Promise.all([
          resolveShopRecipients(
            manager,
            payload.shopId,
            SHOP_PERMISSIONS.ORDER_VIEW,
          ),
          manager.findOne(Order, {
            where: { id: payload.orderId },
            select: { id: true, orderCode: true, shopName: true, status: true },
          }),
        ]);
        const filteredShopUsers = shopUsers.filter(
          (id) => id !== payload.buyerId,
        );
        const fallback = NOTIFICATION_MESSAGES[EVENT_TYPES.ORDER_UPDATED];
        const actionLabel =
          ORDER_ACTION_LABELS[payload.action] ?? 'Order update';
        const buyerMessage = order
          ? {
              title: `${actionLabel} · ${order.orderCode}`,
              body: `Order ${order.orderCode} from ${order.shopName} has been updated (${actionLabel.toLowerCase()}). Open the order to view details and next steps.`,
            }
          : fallback;
        const sellerMessage = order
          ? {
              title: `${actionLabel} · ${order.orderCode}`,
              body: `Order ${order.orderCode} has been updated (${actionLabel.toLowerCase()}). Open the order to view details and next steps.`,
            }
          : fallback;
        return [
          {
            recipientId: payload.buyerId,
            type: EVENT_TYPES.ORDER_UPDATED,
            ...buyerMessage,
            entityType: 'order',
            entityId: payload.orderId,
          },
          ...filteredShopUsers.map((recipientId) => ({
            recipientId,
            type: EVENT_TYPES.ORDER_UPDATED,
            ...sellerMessage,
            entityType: 'seller_order',
            entityId: payload.orderId,
          })),
        ];
      })
      .with(
        { eventType: EVENT_TYPES.SHOP_KYC_DECIDED },
        async ({ payload }) => {
          const msg = NOTIFICATION_MESSAGES[EVENT_TYPES.SHOP_KYC_DECIDED];
          const drafts: TNotificationDraft[] = [
            {
              recipientId: payload.applicantId,
              type: EVENT_TYPES.SHOP_KYC_DECIDED,
              ...msg.applicant,
              entityType: 'shop_kyc',
              entityId: payload.kycId,
              sendEmail: payload.sendEmail,
            },
          ];
          const admins = (await resolveAdminRecipients(manager)).filter(
            (id) => id !== payload.applicantId,
          );
          for (const adminId of admins) {
            drafts.push({
              recipientId: adminId,
              type: EVENT_TYPES.SHOP_KYC_DECIDED,
              ...msg.admin,
              entityType: 'shop_kyc',
              entityId: payload.kycId,
            });
          }
          return drafts;
        },
      )
      // Discard renewal events already queued before the flow was removed.
      .with({ eventType: EVENT_TYPES.SHOP_IDENTITY_RENEWAL }, () => [])
      .with(
        { eventType: EVENT_TYPES.PRODUCT_REVIEW_DECIDED },
        async ({ payload }) => {
          const recipients = await resolveShopRecipients(
            manager,
            payload.shopId,
            SHOP_PERMISSIONS.PRODUCT_VIEW,
          );
          return recipients.map((recipientId) => ({
            recipientId,
            type: EVENT_TYPES.PRODUCT_REVIEW_DECIDED,
            ...NOTIFICATION_MESSAGES[EVENT_TYPES.PRODUCT_REVIEW_DECIDED],
            entityType: 'product',
            entityId: payload.productId,
            sendEmail: true,
          }));
        },
      )
      .with(
        { eventType: EVENT_TYPES.SHOP_INVITATION_CREATED },
        ({ payload }) => [
          {
            recipientId: payload.userId,
            type: EVENT_TYPES.SHOP_INVITATION_CREATED,
            ...NOTIFICATION_MESSAGES[EVENT_TYPES.SHOP_INVITATION_CREATED],
            entityType: 'shop_invitation',
            entityId: payload.invitationId,
            sendEmail: true,
          },
        ],
      )
      .with({ eventType: EVENT_TYPES.DISPUTE_UPDATED }, async ({ payload }) => {
        const msg = NOTIFICATION_MESSAGES[EVENT_TYPES.DISPUTE_UPDATED];
        const drafts: TNotificationDraft[] = [
          {
            recipientId: payload.buyerId,
            type: EVENT_TYPES.DISPUTE_UPDATED,
            ...msg.buyer,
            entityType: 'order',
            entityId: payload.orderId,
            sendEmail: payload.sendEmail,
          },
        ];
        const shopOwners = await resolveShopRecipients(
          manager,
          payload.shopId,
          SHOP_PERMISSIONS.SHOP_OWNER,
        );
        for (const ownerId of shopOwners) {
          drafts.push({
            recipientId: ownerId,
            type: EVENT_TYPES.DISPUTE_UPDATED,
            ...msg.seller,
            entityType: 'seller_dispute',
            entityId: payload.orderId,
            sendEmail: payload.sendEmail,
          });
        }
        if (payload.includeAdmins) {
          const admins = await resolveAdminRecipients(manager);
          for (const adminId of admins) {
            drafts.push({
              recipientId: adminId,
              type: EVENT_TYPES.DISPUTE_UPDATED,
              ...msg.admin,
              entityType: 'dispute_case',
              entityId: payload.disputeCaseId,
            });
          }
        }
        return drafts;
      })
      .with(
        { eventType: EVENT_TYPES.CHAT_MESSAGE_CREATED },
        async ({ payload }) => {
          const rawRecipients =
            payload.senderId !== payload.buyerId
              ? [payload.buyerId]
              : await resolveShopRecipients(
                  manager,
                  payload.shopId,
                  SHOP_PERMISSIONS.CHAT_MANAGE,
                );
          return rawRecipients
            .filter((id) => id !== payload.senderId)
            .map((recipientId) => ({
              recipientId,
              type: EVENT_TYPES.CHAT_MESSAGE_CREATED,
              ...NOTIFICATION_MESSAGES[EVENT_TYPES.CHAT_MESSAGE_CREATED],
              entityType: 'chat_conversation',
              entityId: payload.conversationId,
            }));
        },
      )
      .with(
        { eventType: EVENT_TYPES.VIOLATION_REPORT_UPDATED },
        async ({ payload }) => {
          const admins = await resolveAdminRecipients(manager);
          const recipients = Array.from(
            new Set([...admins, payload.reporterId]),
          );
          return recipients.map((recipientId) => ({
            recipientId,
            type: EVENT_TYPES.VIOLATION_REPORT_UPDATED,
            ...NOTIFICATION_MESSAGES[EVENT_TYPES.VIOLATION_REPORT_UPDATED],
            entityType: 'violation_report',
            entityId: payload.reportId,
          }));
        },
      )
      .with(
        { eventType: EVENT_TYPES.SHOP_DEACTIVATED_FOR_REPORT },
        async ({ payload }) => {
          const owners = await resolveShopRecipients(
            manager,
            payload.shopId,
            SHOP_PERMISSIONS.SHOP_OWNER,
          );
          return owners.map((recipientId) => ({
            recipientId,
            type: EVENT_TYPES.SHOP_DEACTIVATED_FOR_REPORT,
            ...NOTIFICATION_MESSAGES[EVENT_TYPES.SHOP_DEACTIVATED_FOR_REPORT],
            entityType: 'shop',
            entityId: payload.shopId,
          }));
        },
      )
      .exhaustive()
  );
}

async function resolveShopRecipients(
  manager: EntityManager,
  shopId: string,
  permission: string,
): Promise<string[]> {
  const qb = manager
    .getRepository(ShopMember)
    .createQueryBuilder('member')
    .select('DISTINCT member.userId', 'userId')
    .where('member.shopId = :shopId', { shopId });

  if (permission === SHOP_PERMISSIONS.SHOP_OWNER) {
    qb.andWhere('member.memberRole = :ownerRole', {
      ownerRole: ShopMemberRole.OWNER,
    });
  } else {
    qb.leftJoin(
      ShopMemberRoleAssignment,
      'assignment',
      'assignment.memberId = member.id',
    )
      .leftJoin(
        ShopRole,
        'role',
        'role.id = assignment.roleId AND role.shopId = :shopId',
        { shopId },
      )
      .leftJoin(
        ShopRolePermission,
        'rp',
        'rp.roleId = role.id AND rp.permissionKey = :permission',
        { permission },
      )
      .andWhere(
        '(member.memberRole = :ownerRole OR rp.permissionKey IS NOT NULL)',
        { ownerRole: ShopMemberRole.OWNER },
      );
  }

  const rows = await qb.getRawMany<{ userId: string }>();
  return rows.map((row) => row.userId);
}

async function resolveAdminRecipients(
  manager: EntityManager,
): Promise<string[]> {
  const admins = await manager.find(User, {
    where: { role: UserRole.ADMIN, status: UserStatus.ACTIVE },
    select: { id: true },
  });
  return admins.map((u) => u.id);
}
