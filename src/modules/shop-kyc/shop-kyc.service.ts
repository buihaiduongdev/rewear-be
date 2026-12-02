import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import {
  paginate,
  type PaginateConfig,
  type PaginateQuery,
} from 'nestjs-paginate';
import { type EntityManager, In, Repository } from 'typeorm';

import { StorageService } from '@/infrastructure/storage';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { Media } from '@/modules/media/entities';
import { MediaType } from '@/modules/media/enums';
import { MediaService } from '@/modules/media/media.service';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shop, ShopMember } from '@/modules/shop/entities';
import { ShopMemberRole, ShopStatus } from '@/modules/shop/enums';

import {
  IDENTITY_DOCUMENT_SLOT,
  SHOP_KYC_ACTION,
} from './constants/shop-kyc.constant';
import { ShopKyc } from './entities';
import {
  type KycDecisionInput,
  type KycSubmitInput,
} from './schemas/shop-kyc.schema';

@Injectable()
export class ShopKycService {
  constructor(
    @InjectRepository(ShopKyc)
    private readonly kycRepository: Repository<ShopKyc>,
    private readonly storageService: StorageService,
    private readonly mediaService: MediaService,
    private readonly outboxService: OutboxService,
  ) {}

  submit(userId: string, shopId: string, input: KycSubmitInput) {
    return this.kycRepository.manager.transaction(async (manager) => {
      await this.lockInactiveShop(manager, shopId);
      await manager.findOneByOrFail(ShopMember, {
        shopId,
        userId,
        memberRole: ShopMemberRole.OWNER,
      });
      await this.requireConnectedPickup(manager, shopId);

      const existing = await manager.findOne(ShopKyc, {
        where: { shopId },
        relations: { frontMedia: true, backMedia: true },
      });
      const frontMediaId = input.frontMediaId.toLowerCase();
      const backMediaId = input.backMediaId.toLowerCase();
      const { documentNumber } = input.identity;
      if (frontMediaId === backMediaId)
        throw new BadRequestException('Use a different image for each side');

      if (
        existing?.submittedAt &&
        existing.applicantId === userId &&
        existing.documentNumber === documentNumber &&
        existing.frontMediaId === frontMediaId &&
        existing.backMediaId === backMediaId
      )
        return this.toView(existing);

      const [frontMedia, backMedia] = await this.mediaService.verifyMedias(
        manager,
        userId,
        [frontMediaId, backMediaId],
        undefined,
        'private',
      );
      if (
        [frontMedia, backMedia].some(
          (media) => media.mediaType !== MediaType.IMAGE,
        )
      )
        throw new BadRequestException('CCCD photos must be images');

      const replacedIds = [
        existing?.frontMediaId,
        existing?.backMediaId,
      ].filter((id): id is string => Boolean(id));
      const row = existing ?? manager.create(ShopKyc, { shopId });
      const now = new Date();
      Object.assign(row, {
        applicantId: userId,
        documentNumber,
        frontMediaId,
        backMediaId,
        frontMedia,
        backMedia,
        submittedAt: now,
        reviewedAt: null,
        reviewedById: null,
        reason: null,
      });
      await manager.save(ShopKyc, row);
      if (replacedIds.length)
        await manager.update(
          Media,
          { id: In(replacedIds) },
          {
            isAttached: false,
            retiredAt: now,
          },
        );
      await this.recordEvent(manager, row, SHOP_KYC_ACTION.SUBMITTED);
      return this.toView(row);
    });
  }

  decide(actorId: string, id: string, input: KycDecisionInput) {
    return this.kycRepository.manager.transaction(async (manager) => {
      const { shopId } = await manager.findOneOrFail(ShopKyc, {
        select: { shopId: true },
        where: { id },
      });
      const shop = await this.lockInactiveShop(manager, shopId);
      const row = await manager.findOneOrFail(ShopKyc, {
        where: { id, shopId },
        relations: { frontMedia: true, backMedia: true },
      });
      if (!row.submittedAt || !row.documentNumber)
        throw new NotFoundException('KYC is not awaiting review');

      if (input.outcome === SHOP_KYC_ACTION.APPROVED) {
        shop.status = ShopStatus.ACTIVE;
        await manager.save(Shop, shop);
      }

      if (input.outcome === SHOP_KYC_ACTION.REJECTED) row.submittedAt = null;
      row.reviewedById = actorId;
      row.reviewedAt = new Date();
      row.reason = input.reason;
      await manager.save(ShopKyc, row);
      await this.recordEvent(manager, row, input.outcome);
      return this.toView(row, true);
    });
  }

  private lockInactiveShop(manager: EntityManager, shopId: string) {
    return manager.findOneOrFail(Shop, {
      where: { id: shopId, status: ShopStatus.INACTIVE },
      lock: { mode: 'pessimistic_write' },
    });
  }

  private async requireConnectedPickup(manager: EntityManager, shopId: string) {
    const pickup = await manager.findOne(PickupLocation, {
      where: { shopId },
      lock: { mode: 'pessimistic_read' },
    });
    if (pickup?.ghnSyncStatus !== 'CONNECTED' || !pickup.ghnShopId)
      throw new BadRequestException(
        'Connect the shop pickup address to GHN before submitting KYC',
      );
  }

  private recordEvent(
    manager: EntityManager,
    row: ShopKyc,
    action: KycDecisionInput['outcome'] | typeof SHOP_KYC_ACTION.SUBMITTED,
  ) {
    return this.outboxService.record(manager, {
      eventType: EVENT_TYPES.SHOP_KYC_DECIDED,
      resourceId: row.id,
      payload: {
        kycId: row.id,
        shopId: row.shopId,
        applicantId: row.applicantId,
        action,
        sendEmail: action !== SHOP_KYC_ACTION.SUBMITTED,
      },
    });
  }

  async download(id: string, shopId?: string, admin = false) {
    const manager = this.kycRepository.manager;
    const row = await manager.findOne(ShopKyc, {
      where: [
        { frontMediaId: id, ...(shopId && { shopId }) },
        { backMediaId: id, ...(shopId && { shopId }) },
      ],
    });
    if (!row || (admin && !row.submittedAt))
      throw new NotFoundException('Identity document not found');
    const media = await manager.findOneByOrFail(Media, {
      id,
      visibility: 'private',
    });
    if (media.retiredAt)
      throw new NotFoundException('Identity document not found');
    return this.storageService.createDownloadUrl(media.storageKey);
  }

  async detail(id: string, admin = false, shopId?: string) {
    return (await this.loadView(this.kycRepository.manager, id, admin, shopId))
      .view;
  }

  async list(userId: string, query: PaginateQuery, admin = false) {
    const qb = this.kycRepository.createQueryBuilder('a');
    if (!admin)
      qb.innerJoin(
        ShopMember,
        'm',
        'm.shopId=a.shopId AND m.userId=:userId AND m.memberRole=:owner',
        { userId, owner: ShopMemberRole.OWNER },
      ).where('a.applicantId=:userId', { userId });
    if (admin) qb.andWhere('a.submittedAt IS NOT NULL');
    const config: PaginateConfig<ShopKyc> = {
      sortableColumns: ['createdAt', 'id'],
      defaultSortBy: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
      defaultLimit: 50,
      maxLimit: 100,
    };
    const result = await paginate(query, qb, config);
    return { ...result, data: result.data.map((row) => this.summary(row)) };
  }

  private summary(row: ShopKyc) {
    return {
      id: row.id,
      shopId: row.shopId,
      submittedAt: row.submittedAt,
      reviewedAt: row.reviewedAt,
      reason: row.reason,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  private toView(row: ShopKyc, admin = false) {
    const visibleDocs =
      admin && !row.submittedAt
        ? []
        : [
            { slot: IDENTITY_DOCUMENT_SLOT.FRONT, media: row.frontMedia },
            { slot: IDENTITY_DOCUMENT_SLOT.BACK, media: row.backMedia },
          ].filter((doc) => doc.media && !doc.media.retiredAt);
    const result = {
      ...this.summary(row),
      identity: row.documentNumber
        ? { documentNumber: row.documentNumber }
        : null,
      documents: visibleDocs.map((d) => ({
        id: d.media!.id,
        slot: d.slot,
        mimeType: d.media!.mimeType,
        sizeBytes: d.media!.sizeBytes,
      })),
    };
    if (!admin) return result;
    return {
      ...result,
      applicantId: row.applicantId,
      reviewedById: row.reviewedById,
    };
  }

  private async loadView(
    manager: EntityManager,
    id: string,
    admin = false,
    shopId?: string,
  ) {
    const query = manager
      .createQueryBuilder(ShopKyc, 'a')
      .leftJoinAndSelect('a.frontMedia', 'frontMedia')
      .leftJoinAndSelect('a.backMedia', 'backMedia')
      .where('a.id = :id', { id });
    if (shopId) query.andWhere('a.shopId = :shopId', { shopId });
    const row = await query.getOneOrFail();
    return { row, view: this.toView(row, admin) };
  }
}
