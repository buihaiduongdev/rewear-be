import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DataSource, type EntityManager, In } from 'typeorm';

import { SHIPMENT_STATUS } from '@/infrastructure/shipping/provider/ghn/constants/ghn.constant';
import { ShippingService } from '@/infrastructure/shipping/shipping.service';
import { StorageService } from '@/infrastructure/storage';
import { AuthorizationService } from '@/modules/authorization/authorization.service';
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { MediaService } from '@/modules/media/media.service';
import { Order } from '@/modules/order/entities';
import { OrderDeliveryVerification } from '@/modules/order/entities/order-delivery-verification.entity';
import {
  SHIPMENT_STATE,
  UNSAFE_CARRIER_REVIEW_REASONS,
} from '@/modules/shipment/constants/shipment.constant';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';
import { User } from '@/modules/user/entities';
import { UserRole, UserStatus } from '@/modules/user/enums';

import {
  RATING_MIME_TYPES,
  RATING_POLICY,
  SHOP_REVIEW_RANK,
  SHOP_REVIEW_RANK_POLICY,
} from './constants/rating.constant';
import { ShopRating, ShopRatingMedia, ShopRatingVersion } from './entities';
import {
  type RatingInput,
  ratingInputSchema,
  type RatingModerationInput,
  ratingModerationSchema,
  ratingReplySchema,
} from './schemas/rating.schema';

export function hasDeliveryProof(
  order: { deliveryVerifiedAt?: Date | null; cancelledAt?: Date | null },
  proof: {
    deliveredAt: Date;
    actorId: string | null;
    reason: string;
    evidence: string;
  } | null,
  now: Date,
) {
  return Boolean(
    proof &&
    proof.deliveredAt <= now &&
    (!order.cancelledAt || order.cancelledAt > proof.deliveredAt) &&
    order.deliveryVerifiedAt?.getTime() === proof.deliveredAt.getTime() &&
    proof.actorId &&
    proof.reason?.trim() &&
    proof.evidence?.trim(),
  );
}

type RatingAttachment = {
  id: string;
  url: string;
  mimeType: (typeof RATING_MIME_TYPES)[number];
};

export function publicRating(
  row: ShopRating,
  attachments: RatingAttachment[] = [],
) {
  return {
    id: row.id,
    shopId: row.shopId,
    ...(row.buyer ? { buyerName: row.buyer.fullName } : {}),
    stars: row.stars,
    comment: row.commentHidden ? null : row.comment,
    mediaIds: row.mediaHidden ? [] : row.mediaIds,
    mediaUrls: row.mediaHidden ? [] : attachments.map(({ url }) => url),
    attachments: row.mediaHidden ? [] : attachments,
    reply: row.replyHidden ? null : row.reply,
    revision: row.revision,
    updatedAt: row.updatedAt,
    verifiedTransaction: true,
  };
}

export function summarizeRatings(rows: ShopRating[]) {
  const eligible = rows.filter((row) => !row.invalidated);
  const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const row of eligible) distribution[row.stars]++;
  const average = eligible.length
    ? eligible.reduce((sum, row) => sum + row.stars, 0) / eligible.length
    : null;
  const verifiedBuyerCount = new Set(eligible.map((row) => row.buyerId)).size;
  return {
    count: eligible.length,
    average,
    distribution,
    verifiedBuyerCount,
    rank: shopReviewRank(verifiedBuyerCount, average ?? 0),
  };
}

function shopReviewRank(buyerCount: number, average: number) {
  const { rated, wellRated, topRated } = SHOP_REVIEW_RANK_POLICY;
  if (buyerCount >= topRated.minBuyers && average >= topRated.minAverage)
    return SHOP_REVIEW_RANK.TOP_RATED;
  if (buyerCount >= wellRated.minBuyers && average >= wellRated.minAverage)
    return SHOP_REVIEW_RANK.WELL_RATED;
  if (buyerCount >= rated.minBuyers) return SHOP_REVIEW_RANK.RATED;
  return SHOP_REVIEW_RANK.INSUFFICIENT_REVIEWS;
}

@Injectable()
export class RatingsService {
  constructor(
    private readonly db: DataSource,
    private readonly authorization: AuthorizationService,
    private readonly storage: StorageService,
    private readonly media: MediaService,
    private readonly shipping: ShippingService,
  ) {}

  async assertActiveUser(manager: EntityManager, userId: string) {
    const user = await manager.findOneBy(User, {
      id: userId,
      status: UserStatus.ACTIVE,
    });
    if (!user) throw new ForbiddenException('Active user required');
    return user;
  }

  private async reviewEligibility(
    manager: EntityManager,
    buyerId: string,
    orderId: string,
    now: Date,
  ) {
    await this.assertActiveUser(manager, buyerId);
    const order = await manager.findOneBy(Order, { id: orderId, buyerId });
    if (!order) throw new NotFoundException('Order not found');
    const proof = await manager.findOneBy(OrderDeliveryVerification, {
      orderId,
    });
    if (hasDeliveryProof(order, proof, now))
      return { eligible: true, order, proofId: proof!.id };

    const observed = order.deliveryObservedAt;
    if (
      !observed ||
      observed > now ||
      (order.cancelledAt && order.cancelledAt <= observed)
    )
      return { eligible: false, order, proofId: null };

    const shipment = await manager.findOneBy(Shipment, { orderId });
    if (
      !shipment?.orderCode ||
      shipment.payload.simulated === true ||
      shipment.state === SHIPMENT_STATE.CANCELLED ||
      (shipment.reviewReason &&
        UNSAFE_CARRIER_REVIEW_REASONS.includes(shipment.reviewReason))
    )
      return { eligible: false, order, proofId: null };

    const snapshot = await this.shipping
      .query(shipment.id, shipment.carrierShopId)
      .catch(() => null);
    const eligible =
      snapshot?.status === SHIPMENT_STATUS.DELIVERED &&
      snapshot.orderCode === shipment.orderCode &&
      snapshot.codAmount === shipment.codAmount;
    return { eligible, order, proofId: null };
  }

  async eligibility(buyerId: string, orderId: string) {
    const { eligible } = await this.reviewEligibility(
      this.db.manager,
      buyerId,
      orderId,
      new Date(),
    );
    return { eligible };
  }

  private async assertReplyAccess(
    manager: EntityManager,
    actorId: string,
    shopId: string,
  ) {
    await this.assertActiveUser(manager, actorId);
    const shop = await manager.findOneBy(Shop, {
      id: shopId,
      status: ShopStatus.ACTIVE,
    });
    if (
      !shop ||
      !(await this.authorization.hasPermission(
        actorId,
        shopId,
        SHOP_PERMISSIONS.RATING_REPLY,
        manager,
      ))
    )
      throw new ForbiddenException('Shop rating reply permission required');
  }

  private async assertAdmin(manager: EntityManager, actorId: string) {
    const actor = await this.assertActiveUser(manager, actorId);
    if (actor.role !== UserRole.ADMIN)
      throw new ForbiddenException('Admin required');
  }

  async find(manager: EntityManager, id: string) {
    const row = await manager.findOneBy(ShopRating, { id });
    if (!row) throw new NotFoundException('Rating not found');
    return row;
  }

  private async attachMedia(
    manager: EntityManager,
    buyerId: string,
    order: Order,
    mediaIds: string[],
  ) {
    if (!mediaIds.length) return;
    const existing = await manager.findBy(ShopRatingMedia, {
      mediaId: In(mediaIds),
      buyerId,
      shopId: order.shopId,
    });
    if (existing.some((row) => row.media.retiredAt))
      throw new BadRequestException(
        'Only owned Shop rating media can be attached',
      );
    if (existing.length) {
      await manager.update(
        ShopRatingMedia,
        { id: In(existing.map((row) => row.id)) },
        { orderId: order.id },
      );
    }
    const existingIds = new Set(existing.map((row) => row.mediaId));
    for (const mediaId of mediaIds) {
      if (existingIds.has(mediaId)) continue;
      const file = await this.media.verifyMedia(
        manager,
        buyerId,
        mediaId,
        'public',
      );
      const limit = file.mimeType.startsWith('image/')
        ? RATING_POLICY.IMAGE_BYTES
        : RATING_POLICY.VIDEO_BYTES;
      if (
        !RATING_MIME_TYPES.some((mimeType) => mimeType === file.mimeType) ||
        file.sizeBytes > limit
      )
        throw new BadRequestException('Invalid rating media');
      await manager.getRepository(ShopRatingMedia).save({
        buyerId,
        shopId: order.shopId,
        orderId: order.id,
        mediaId: file.id,
      });
    }
  }

  private async version(
    manager: EntityManager,
    row: ShopRating,
    actorId: string,
    kind: 'BUYER' | 'REPLY',
  ) {
    const snapshot =
      kind === 'BUYER'
        ? {
            orderId: row.orderId,
            deliveryVerificationId: row.deliveryVerificationId,
            stars: row.stars,
            comment: row.comment,
            mediaIds: row.mediaIds,
          }
        : { text: row.reply };
    await manager.getRepository(ShopRatingVersion).save({
      ratingId: row.id,
      actorId,
      kind,
      revision: kind === 'BUYER' ? row.revision : row.replyRevision,
      snapshot,
    });
  }

  async upsert(buyerId: string, input: RatingInput) {
    const parsed = ratingInputSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException('Invalid rating');
    const value = parsed.data;
    const { eligible, proofId } = await this.reviewEligibility(
      this.db.manager,
      buyerId,
      value.orderId,
      new Date(),
    );
    if (!eligible)
      throw new ForbiddenException('Verified delivery required to rate Shop');
    return this.db.transaction(async (manager) => {
      const order = await manager.findOneOrFail(Order, {
        where: { id: value.orderId, buyerId },
        lock: { mode: 'pessimistic_read' },
      });
      if (
        !proofId &&
        (!order.deliveryObservedAt ||
          (order.cancelledAt && order.cancelledAt <= order.deliveryObservedAt))
      )
        throw new ForbiddenException('Verified delivery required to rate Shop');
      await this.attachMedia(manager, buyerId, order, value.mediaIds);
      await manager.findOneOrFail(User, {
        where: { id: buyerId },
        lock: { mode: 'pessimistic_write' },
      });
      const repo = manager.getRepository(ShopRating);
      let row = await repo.findOneBy({ buyerId, shopId: order.shopId });
      if (!row)
        row = repo.create({
          buyerId,
          shopId: order.shopId,
          revision: 0,
          reply: null,
          replyRevision: 0,
          commentHidden: false,
          mediaHidden: false,
          replyHidden: false,
          invalidated: false,
        });
      Object.assign(row, {
        orderId: order.id,
        deliveryVerificationId: proofId,
        stars: value.stars,
        comment: value.comment,
        mediaIds: value.mediaIds,
        revision: row.revision + 1,
      });
      row = await repo.save(row);
      await this.version(manager, row, buyerId, 'BUYER');
      return this.privateView(
        row,
        (await this.resolveAttachments(manager, [row])).get(row.id),
      );
    });
  }

  async reply(actorId: string, ratingId: string, text: string) {
    const parsed = ratingReplySchema.safeParse({ text });
    if (!parsed.success) throw new BadRequestException('Invalid rating reply');
    return this.db.transaction(async (manager) => {
      const row = await this.find(manager, ratingId);
      await this.assertReplyAccess(manager, actorId, row.shopId);
      row.reply = parsed.data.text;
      row.replyRevision++;
      await manager.save(row);
      await this.version(manager, row, actorId, 'REPLY');
      return {
        ...publicRating(row),
        reply: row.reply,
        replyHidden: row.replyHidden,
        replyRevision: row.replyRevision,
      };
    });
  }

  async moderate(
    actorId: string,
    ratingId: string,
    input: RatingModerationInput,
  ) {
    const parsed = ratingModerationSchema.safeParse(input);
    if (!parsed.success)
      throw new BadRequestException(
        'Verified moderation basis required; low stars are not a violation',
      );
    return this.db.transaction(async (manager) => {
      await this.assertAdmin(manager, actorId);
      const row = await this.find(manager, ratingId);
      const decision = parsed.data;
      if (decision.component === 'rating') row.invalidated = decision.hidden;
      if (decision.component === 'comment') row.commentHidden = decision.hidden;
      if (decision.component === 'media') row.mediaHidden = decision.hidden;
      if (decision.component === 'reply') row.replyHidden = decision.hidden;
      await manager.save(row);
      return this.privateView(
        row,
        (await this.resolveAttachments(manager, [row])).get(row.id),
      );
    });
  }

  private async resolveAttachments(manager: EntityManager, rows: ShopRating[]) {
    const allIds = [...new Set(rows.flatMap((row) => row.mediaIds))];
    const map = new Map<string, RatingAttachment[]>();
    if (!allIds.length) return map;
    const links = await manager.findBy(ShopRatingMedia, {
      mediaId: In(allIds),
    });
    const byMediaId = new Map<string, RatingAttachment>();
    for (const link of links) {
      const mimeType = RATING_MIME_TYPES.find(
        (type) => type === link.media.mimeType,
      );
      if (link.media.retiredAt || !mimeType) continue;
      byMediaId.set(link.mediaId, {
        id: link.mediaId,
        url: this.storage.getPublicUrl(link.media.storageKey),
        mimeType,
      });
    }
    for (const row of rows) {
      map.set(
        row.id,
        row.mediaIds.flatMap((id) => byMediaId.get(id) ?? []),
      );
    }
    return map;
  }

  private privateView(row: ShopRating, attachments: RatingAttachment[] = []) {
    return {
      ...publicRating(row, attachments),
      orderId: row.orderId,
      comment: row.comment,
      mediaIds: row.mediaIds,
      mediaUrls: attachments.map(({ url }) => url),
      attachments,
      reply: row.reply,
      replyRevision: row.replyRevision,
      commentHidden: row.commentHidden,
      mediaHidden: row.mediaHidden,
      replyHidden: row.replyHidden,
      invalidated: row.invalidated,
      createdAt: row.createdAt,
    };
  }

  async mine(buyerId: string, offset = 0) {
    await this.assertActiveUser(this.db.manager, buyerId);
    const rows = await this.db.manager.find(ShopRating, {
      where: { buyerId },
      order: { updatedAt: 'DESC', id: 'ASC' },
      skip: offset,
      take: 50,
    });
    const urlMap = await this.resolveAttachments(this.db.manager, rows);
    return rows.map((row) => this.privateView(row, urlMap.get(row.id) ?? []));
  }

  async history(actorId: string, ratingId: string, offset = 0) {
    const manager = this.db.manager;
    await this.assertActiveUser(manager, actorId);
    const row = await this.find(manager, ratingId);
    if (row.buyerId !== actorId) await this.assertAdmin(manager, actorId);
    return manager.find(ShopRatingVersion, {
      where: { ratingId },
      order: { createdAt: 'ASC', id: 'ASC' },
      skip: offset,
      take: 50,
    });
  }

  async replyHistory(actorId: string, ratingId: string, offset = 0) {
    const manager = this.db.manager;
    const row = await this.find(manager, ratingId);
    await this.assertReplyAccess(manager, actorId, row.shopId);
    return manager.find(ShopRatingVersion, {
      where: { ratingId, kind: 'REPLY' },
      order: { revision: 'ASC' },
      skip: offset,
      take: 50,
    });
  }

  async publicShop(shopId: string, offset = 0) {
    const rows = await this.db.manager.find(ShopRating, {
      where: { shopId, invalidated: false },
      relations: { buyer: true },
      order: { updatedAt: 'DESC', id: 'ASC' },
    });
    const pageRows = rows.slice(offset, offset + 50);
    const urlMap = await this.resolveAttachments(this.db.manager, pageRows);
    return {
      summary: summarizeRatings(rows),
      ratings: pageRows.map((row) =>
        publicRating(row, urlMap.get(row.id) ?? []),
      ),
    };
  }
}
