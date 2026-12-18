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
import { Media } from '@/modules/media/entities';
import { MediaService } from '@/modules/media/media.service';
import { Order, OrderEvent } from '@/modules/order/entities';
import {
  HYDRATE_ORDER_EVENT_ACTIONS,
  toOrderResponse,
} from '@/modules/order/schemas/order.schema';
import {
  SHIPMENT_STATE,
  UNSAFE_CARRIER_REVIEW_REASONS,
} from '@/modules/shipment/constants/shipment.constant';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';
import { User } from '@/modules/user/entities';
import { UserStatus } from '@/modules/user/enums';

import {
  RATING_MIME_TYPES,
  RATING_POLICY,
  SHOP_REVIEW_RANK,
  SHOP_REVIEW_RANK_POLICY,
} from './constants/rating.constant';
import { ShopRating } from './entities';
import {
  type RatingInput,
  ratingInputSchema,
  ratingReplySchema,
} from './schemas/rating.schema';

export function hasDeliveryProof(
  order: { deliveryObservedAt?: Date | null; cancelledAt?: Date | null },
  now: Date,
) {
  return Boolean(
    order.deliveryObservedAt &&
    order.deliveryObservedAt <= now &&
    (!order.cancelledAt || order.cancelledAt > order.deliveryObservedAt),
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
    comment: row.comment,
    mediaIds: row.mediaIds,
    mediaUrls: attachments.map(({ url }) => url),
    attachments,
    reply: row.reply,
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
    const rawOrder = await manager.findOneBy(Order, { id: orderId, buyerId });
    if (!rawOrder) throw new NotFoundException('Order not found');
    const events = await manager.find(OrderEvent, {
      where: { orderId, action: In([...HYDRATE_ORDER_EVENT_ACTIONS]) },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    const order = toOrderResponse(rawOrder, events);
    if (hasDeliveryProof(order, now)) return { eligible: true, order };

    const observed = order.deliveryObservedAt;
    if (
      !observed ||
      observed > now ||
      (order.cancelledAt && order.cancelledAt <= observed)
    )
      return { eligible: false, order };

    const shipment = await manager.findOneBy(Shipment, { orderId });
    if (
      !shipment?.orderCode ||
      shipment.payload.simulated === true ||
      shipment.state === SHIPMENT_STATE.CANCELLED ||
      (shipment.reviewReason &&
        UNSAFE_CARRIER_REVIEW_REASONS.includes(shipment.reviewReason))
    )
      return { eligible: false, order };

    const snapshot = await this.shipping
      .query(shipment.id, shipment.carrierShopId)
      .catch(() => null);
    const eligible =
      snapshot?.status === SHIPMENT_STATUS.DELIVERED &&
      snapshot.orderCode === shipment.orderCode &&
      snapshot.codAmount === shipment.codAmount;
    return { eligible, order };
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
    const existingRating = await manager.findOneBy(ShopRating, {
      buyerId,
      shopId: order.shopId,
    });
    const retainedIds = new Set(existingRating?.mediaIds ?? []);
    const retainedFiles = retainedIds.size
      ? await manager.findBy(Media, {
          id: In(mediaIds.filter((id) => retainedIds.has(id))),
          uploadedById: buyerId,
        })
      : [];
    if (retainedFiles.some((file) => file.retiredAt))
      throw new BadRequestException(
        'Only owned Shop rating media can be attached',
      );
    const verifiedRetainedIds = new Set(retainedFiles.map((file) => file.id));
    for (const mediaId of mediaIds) {
      if (verifiedRetainedIds.has(mediaId)) continue;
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
    }
  }

  async upsert(buyerId: string, input: RatingInput) {
    const parsed = ratingInputSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException('Invalid rating');
    const value = parsed.data;
    const { eligible } = await this.reviewEligibility(
      this.db.manager,
      buyerId,
      value.orderId,
      new Date(),
    );
    if (!eligible)
      throw new ForbiddenException('Verified delivery required to rate Shop');
    return this.db.transaction(async (manager) => {
      const rawOrder = await manager.findOneOrFail(Order, {
        where: { id: value.orderId, buyerId },
        lock: { mode: 'pessimistic_read' },
      });
      const events = await manager.find(OrderEvent, {
        where: {
          orderId: rawOrder.id,
          action: In([...HYDRATE_ORDER_EVENT_ACTIONS]),
        },
        order: { createdAt: 'ASC', id: 'ASC' },
      });
      const order = toOrderResponse(rawOrder, events);
      if (
        !order.deliveryObservedAt ||
        (order.cancelledAt && order.cancelledAt <= order.deliveryObservedAt)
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
          reply: null,
          invalidated: false,
        });
      Object.assign(row, {
        orderId: order.id,
        stars: value.stars,
        comment: value.comment,
        mediaIds: value.mediaIds,
      });
      row = await repo.save(row);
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
      await manager.save(row);
      return {
        ...publicRating(row),
        reply: row.reply,
      };
    });
  }

  private async resolveAttachments(manager: EntityManager, rows: ShopRating[]) {
    const allIds = [...new Set(rows.flatMap((row) => row.mediaIds))];
    const map = new Map<string, RatingAttachment[]>();
    if (!allIds.length) return map;
    const files = await manager.findBy(Media, { id: In(allIds) });
    const byMediaId = new Map<string, RatingAttachment>();
    for (const file of files) {
      const mimeType = RATING_MIME_TYPES.find((type) => type === file.mimeType);
      if (file.retiredAt || !mimeType) continue;
      byMediaId.set(file.id, {
        id: file.id,
        url: this.storage.getPublicUrl(file.storageKey),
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
