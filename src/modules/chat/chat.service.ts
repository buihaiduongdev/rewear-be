import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Brackets, DataSource, type EntityManager, In } from 'typeorm';

import { StorageService } from '@/infrastructure/storage';
import { AuthorizationService } from '@/modules/authorization/authorization.service';
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { MediaService } from '@/modules/media/media.service';
import { Shop, ShopMember } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';

import { CHAT_SIDE } from './constants/chat.constant';
import { ChatConversation, ChatMessage } from './entities';
import { ChatMessageMedia } from './entities/chat-message-media.entity';
import { type ChatPageInput, type SendChatInput } from './schemas/chat.schema';

@Injectable()
export class ChatService {
  constructor(
    private readonly db: DataSource,
    private readonly authorization: AuthorizationService,
    private readonly media: MediaService,
    private readonly outboxService: OutboxService,
    private readonly storage: StorageService,
  ) {}

  async openConversation(buyerId: string, shopId: string) {
    const existing = await this.db.manager.findOneBy(ChatConversation, {
      buyerId,
      shopId,
    });
    if (existing) return existing;

    const canOpen = await this.db.manager
      .createQueryBuilder(Shop, 'shop')
      .leftJoin(
        ShopMember,
        'member',
        'member.shopId = shop.id AND member.userId = :buyerId',
        { buyerId },
      )
      .where(
        'shop.id = :shopId AND shop.status = :status AND member.id IS NULL',
        { shopId, status: ShopStatus.ACTIVE },
      )
      .getExists();
    if (!canOpen) {
      throw new ForbiddenException('Cannot open chat with this shop');
    }

    const { raw } = await this.db.manager
      .createQueryBuilder()
      .insert()
      .into(ChatConversation)
      .values({ buyerId, shopId })
      .orUpdate(['buyerId'], ['buyerId', 'shopId'])
      .returning('*')
      .execute();
    return raw[0] as ChatConversation;
  }

  async getConversation(userId: string, id: string) {
    const { row } = await this.getAuthorizedConversation(userId, id);
    return (await this.toConversationViews([row], userId))[0];
  }

  async listConversations(userId: string, input: ChatPageInput) {
    const member = await this.db.manager.findOneBy(ShopMember, { userId });
    const shopId =
      member &&
      (await this.authorization.hasPermission(
        userId,
        member.shopId,
        SHOP_PERMISSIONS.CHAT_MANAGE,
      ))
        ? member.shopId
        : null;

    const [rows, total] = await this.db.manager
      .createQueryBuilder(ChatConversation, 'conversation')
      .leftJoinAndSelect('conversation.buyer', 'buyer')
      .leftJoinAndSelect('conversation.shop', 'shop')
      .leftJoinAndSelect('shop.logoMedia', 'logoMedia')
      .where(
        new Brackets((q) => {
          q.where('conversation.buyerId = :userId', { userId });
          if (shopId) q.orWhere('conversation.shopId = :shopId', { shopId });
        }),
      )
      .orderBy('conversation.lastMessageAt', 'DESC', 'NULLS LAST')
      .addOrderBy('conversation.id', 'DESC')
      .take(input.limit)
      .skip(input.offset)
      .getManyAndCount();

    if (!rows.length) return { items: [], total, ...input };

    return {
      items: await this.toConversationViews(rows, userId),
      total,
      ...input,
    };
  }

  async listMessages(userId: string, id: string, input: ChatPageInput) {
    await this.getAuthorizedConversation(userId, id);
    const [rows, total] = await this.db.manager
      .createQueryBuilder(ChatMessage, 'message')
      .where('message.conversationId = :id', { id })
      .orderBy('message.createdAt', 'DESC')
      .addOrderBy('message.id', 'DESC')
      .take(input.limit)
      .skip(input.offset)
      .getManyAndCount();
    rows.reverse();

    const links = rows.length
      ? await this.db.manager.find(ChatMessageMedia, {
          where: { messageId: In(rows.map((row) => row.id)) },
          relations: { media: true },
          order: { sortOrder: 'ASC' },
        })
      : [];

    return {
      items: rows.map((row) => ({
        id: row.id,
        conversationId: row.conversationId,
        senderId: row.senderId,
        text: row.text,
        createdAt: row.createdAt,
        media: links
          .filter((link) => link.messageId === row.id)
          .map(({ media }) => ({
            id: media.id,
            mimeType: media.mimeType,
            sizeBytes: media.sizeBytes,
          })),
      })),
      total,
      ...input,
    };
  }

  sendMessage(userId: string, id: string, input: SendChatInput) {
    return this.db.transaction(async (manager) => {
      const { row } = await this.getAuthorizedConversation(userId, id, manager);

      const verifiedMedia = (
        await this.media.verifyMedias(
          manager,
          userId,
          input.mediaIds,
          'private',
        )
      ).map(({ id: mediaId, mimeType, sizeBytes }) => ({
        id: mediaId,
        mimeType,
        sizeBytes,
      }));

      const message = await manager.save(
        ChatMessage,
        manager.create(ChatMessage, {
          conversationId: id,
          senderId: userId,
          text: input.text ?? null,
        }),
      );

      if (input.mediaIds.length) {
        await manager.save(
          ChatMessageMedia,
          input.mediaIds.map((mediaId, sortOrder) =>
            manager.create(ChatMessageMedia, {
              mediaId,
              messageId: message.id,
              sortOrder,
            }),
          ),
        );
      }

      await manager.update(ChatConversation, row.id, {
        lastMessageAt: message.createdAt,
      });
      await this.outboxService.record(manager, {
        eventType: EVENT_TYPES.CHAT_MESSAGE_CREATED,
        resourceId: row.id,
        payload: {
          messageId: message.id,
          conversationId: row.id,
          buyerId: row.buyerId,
          shopId: row.shopId,
          senderId: message.senderId,
        },
      });
      return {
        id: message.id,
        conversationId: message.conversationId,
        senderId: message.senderId,
        text: message.text,
        createdAt: message.createdAt,
        media: verifiedMedia,
      };
    });
  }

  async markAsRead(userId: string, id: string) {
    const { row, side } = await this.getAuthorizedConversation(userId, id);
    const now = new Date();
    await this.db.manager.update(
      ChatConversation,
      row.id,
      side === CHAT_SIDE.BUYER
        ? { buyerLastReadAt: now }
        : { shopLastReadAt: now },
    );
    return (await this.toConversationViews([row], userId, true))[0];
  }

  async getMediaDownloadUrl(userId: string, id: string) {
    const link = await this.db.manager
      .createQueryBuilder(ChatMessageMedia, 'link')
      .innerJoinAndSelect('link.media', 'media')
      .innerJoinAndSelect('link.message', 'message')
      .innerJoinAndSelect('message.conversation', 'conversation')
      .where('link.mediaId = :mediaId', { mediaId: id })
      .andWhere('media.visibility = :visibility', { visibility: 'private' })
      .andWhere('media.retiredAt IS NULL')
      .getOne();
    if (!link) {
      throw new NotFoundException('Attached chat media not found');
    }
    await this.resolveConversationSide(link.message.conversation, userId);
    return this.storage.createDownloadUrl(link.media.storageKey);
  }

  private async getAuthorizedConversation(
    userId: string,
    id: string,
    manager: EntityManager = this.db.manager,
  ) {
    const row = await manager.findOneOrFail(ChatConversation, {
      where: { id },
      relations: { buyer: true, shop: { logoMedia: true } },
    });
    const side = await this.resolveConversationSide(row, userId, manager);
    return { row, side };
  }

  private async resolveConversationSide(
    row: ChatConversation,
    userId: string,
    manager: EntityManager = this.db.manager,
  ) {
    if (row.buyerId === userId) return CHAT_SIDE.BUYER;
    if (
      await this.authorization.hasPermission(
        userId,
        row.shopId,
        SHOP_PERMISSIONS.CHAT_MANAGE,
        manager,
      )
    ) {
      return CHAT_SIDE.SHOP;
    }
    throw new ForbiddenException('Chat access denied');
  }

  private async countUnreadMessages(conversationIds: string[], userId: string) {
    if (!conversationIds.length) return new Map<string, number>();
    const rows: Array<{ conversationId: string; cnt: string }> =
      await this.db.manager.query(
        `
        SELECT m."conversationId", COUNT(*)::int AS cnt
        FROM chat_messages m
        JOIN chat_conversations c ON c.id = m."conversationId"
        WHERE m."conversationId" = ANY($1::uuid[])
          AND (
            (c."buyerId" = $2 AND m."senderId" != c."buyerId" AND (c."buyerLastReadAt" IS NULL OR m."createdAt" > c."buyerLastReadAt"))
            OR
            (c."buyerId" != $2 AND m."senderId" = c."buyerId" AND (c."shopLastReadAt" IS NULL OR m."createdAt" > c."shopLastReadAt"))
          )
        GROUP BY m."conversationId"
        `,
        [conversationIds, userId],
      );
    return new Map(rows.map((r) => [r.conversationId, Number(r.cnt)]));
  }

  private async toConversationViews(
    rows: ChatConversation[],
    userId: string,
    skipUnread = false,
  ) {
    const unreadMap = skipUnread
      ? new Map<string, number>()
      : await this.countUnreadMessages(
          rows.map((r) => r.id),
          userId,
        );
    return rows.map((row) => ({
      id: row.id,
      buyerId: row.buyerId,
      buyerName: row.buyer.fullName,
      shopId: row.shopId,
      shopName: row.shop.name,
      shopLogoUrl:
        row.shop.logoMedia && !row.shop.logoMedia.retiredAt
          ? this.storage.getPublicUrl(row.shop.logoMedia.storageKey)
          : null,
      side: row.buyerId === userId ? CHAT_SIDE.BUYER : CHAT_SIDE.SHOP,
      unreadCount: unreadMap.get(row.id) ?? 0,
      lastMessageAt: row.lastMessageAt,
    }));
  }
}
