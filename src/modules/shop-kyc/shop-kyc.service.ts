import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { paginate, type PaginateQuery } from 'nestjs-paginate';
import { IsNull, Not, Repository } from 'typeorm';

import { StorageService } from '@/infrastructure/storage';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { Media } from '@/modules/media/entities';
import { MediaService } from '@/modules/media/media.service';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';

import {
  IDENTITY_DOCUMENT_SLOT,
  SHOP_KYC_ACTION,
} from './constants/shop-kyc.constant';
import { ShopKyc } from './entities';
import { SHOP_KYC_PAGINATION_CONFIG } from './pagination.config';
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
      const shop = await manager.findOneOrFail(Shop, {
        where: { id: shopId, status: ShopStatus.INACTIVE },
        relations: { kyc: { frontMedia: true, backMedia: true } },
      });
      if (
        !(await manager.existsBy(PickupLocation, {
          shopId,
          ghnSyncStatus: 'CONNECTED',
          ghnShopId: Not(IsNull()),
        }))
      )
        throw new BadRequestException(
          'Connected GHN pickup location is required',
        );
      const kyc =
        shop.kyc ?? manager.create(ShopKyc, { shopId, applicantId: userId });
      const [frontMedia, backMedia] = await this.mediaService.replaceImages(
        manager,
        userId,
        [input.frontMediaId, input.backMediaId],
        [kyc.frontMedia, kyc.backMedia].filter(
          (media): media is Media => !!media,
        ),
        'private',
      );
      manager.merge(ShopKyc, kyc, {
        frontMedia,
        backMedia,
        frontMediaId: frontMedia.id,
        backMediaId: backMedia.id,
        documentNumber: input.identity.documentNumber,
        submittedAt: new Date(),
        reviewedAt: null,
        reviewedById: null,
        reason: null,
      });
      await manager.save(ShopKyc, kyc);
      await this.outboxService.record(manager, {
        eventType: EVENT_TYPES.SHOP_KYC_DECIDED,
        resourceId: kyc.id,
        payload: {
          kycId: kyc.id,
          shopId: kyc.shopId,
          applicantId: kyc.applicantId,
          action: SHOP_KYC_ACTION.SUBMITTED,
          sendEmail: false,
        },
      });
      return this.toView(kyc);
    });
  }

  decide(actorId: string, id: string, input: KycDecisionInput) {
    return this.kycRepository.manager.transaction(async (manager) => {
      const kyc = await manager.findOneOrFail(ShopKyc, {
        where: {
          id,
          submittedAt: Not(IsNull()),
          shop: { status: ShopStatus.INACTIVE },
        },
        relations: { shop: true, frontMedia: true, backMedia: true },
      });
      if (input.outcome === SHOP_KYC_ACTION.APPROVED) {
        kyc.shop.status = ShopStatus.ACTIVE;
        await manager.save(Shop, kyc.shop);
      }

      manager.merge(ShopKyc, kyc, {
        submittedAt:
          input.outcome === SHOP_KYC_ACTION.APPROVED ? kyc.submittedAt : null,
        reviewedById: actorId,
        reviewedAt: new Date(),
        reason: input.reason,
      });
      await manager.save(ShopKyc, kyc);
      await this.outboxService.record(manager, {
        eventType: EVENT_TYPES.SHOP_KYC_DECIDED,
        resourceId: kyc.id,
        payload: {
          kycId: kyc.id,
          shopId: kyc.shopId,
          applicantId: kyc.applicantId,
          action: input.outcome,
          sendEmail: true,
        },
      });
      return this.toView(kyc, true);
    });
  }

  async download(id: string, shopId?: string, admin = false) {
    const query = this.kycRepository.manager
      .createQueryBuilder(Media, 'media')
      .innerJoin(
        ShopKyc,
        'kyc',
        '(kyc.frontMediaId = media.id OR kyc.backMediaId = media.id)',
      )
      .where('media.id = :id', { id })
      .andWhere('media.visibility = :visibility', { visibility: 'private' })
      .andWhere('media.retiredAt IS NULL');
    if (shopId) query.andWhere('kyc.shopId = :shopId', { shopId });
    if (admin) query.andWhere('kyc.submittedAt IS NOT NULL');
    const media = await query.getOne();
    if (!media) throw new NotFoundException('Identity document not found');
    return this.storageService.createDownloadUrl(media.storageKey);
  }

  async findOne(shopId: string) {
    const kyc = await this.kycRepository.findOneOrFail({
      where: { shopId },
      relations: { frontMedia: true, backMedia: true },
    });
    return this.toView(kyc);
  }

  async findOneForAdmin(id: string) {
    const kyc = await this.kycRepository.findOneOrFail({
      where: { id },
      relations: { frontMedia: true, backMedia: true },
    });
    return this.toView(kyc, true);
  }

  async findAll(query: PaginateQuery) {
    const qb = this.kycRepository
      .createQueryBuilder('kyc')
      .innerJoin('kyc.shop', 'shop')
      .where('shop.status = :status', { status: ShopStatus.INACTIVE })
      .andWhere('kyc.submittedAt IS NOT NULL')
      .andWhere('kyc.reviewedAt IS NULL');
    const result = await paginate(query, qb, SHOP_KYC_PAGINATION_CONFIG);
    return { ...result, data: result.data.map((kyc) => this.summary(kyc)) };
  }

  private summary(kyc: ShopKyc) {
    return {
      id: kyc.id,
      shopId: kyc.shopId,
      submittedAt: kyc.submittedAt,
      reviewedAt: kyc.reviewedAt,
      reason: kyc.reason,
      createdAt: kyc.createdAt,
      updatedAt: kyc.updatedAt,
    };
  }

  private toView(kyc: ShopKyc, admin = false) {
    const visibleDocs =
      admin && !kyc.submittedAt
        ? []
        : [
            { slot: IDENTITY_DOCUMENT_SLOT.FRONT, media: kyc.frontMedia },
            { slot: IDENTITY_DOCUMENT_SLOT.BACK, media: kyc.backMedia },
          ].filter((doc) => doc.media && !doc.media.retiredAt);
    const result = {
      ...this.summary(kyc),
      identity: kyc.documentNumber
        ? { documentNumber: kyc.documentNumber }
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
      applicantId: kyc.applicantId,
      reviewedById: kyc.reviewedById,
    };
  }
}
