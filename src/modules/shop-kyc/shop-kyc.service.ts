import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import {
  paginate,
  type PaginateConfig,
  type PaginateQuery,
} from 'nestjs-paginate';
import { type EntityManager, IsNull, Repository } from 'typeorm';

import { handleDatabaseConstraint } from '@/common/utils/database-constraint.util';
import { StorageService } from '@/infrastructure/storage';
import { EVENT_TYPES } from '@/modules/event/constants/event-type.constant';
import { OutboxService } from '@/modules/event/outbox.service';
import { Media } from '@/modules/media/entities';
import { MediaType } from '@/modules/media/enums';
import { MediaService } from '@/modules/media/media.service';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { ShopBankAccount } from '@/modules/shop-finance/entities';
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
  type KycUploadInput,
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

  async create(userId: string, shopId: string) {
    try {
      const row = await this.kycRepository.save({
        shopId,
        applicantId: userId,
        bankAccountId: null,
        documentNumber: null,
        submittedAt: null,
        reviewedById: null,
        reviewedAt: null,
        reason: null,
        frontMediaId: null,
        backMediaId: null,
      });
      return this.toView(row);
    } catch (error) {
      handleDatabaseConstraint(error, {
        UQ_initial_shop_kyc: 'Shop already has a KYC record',
      });
    }
  }

  submit(shopId: string, id: string, input: KycSubmitInput) {
    return this.kycRepository.manager.transaction(async (manager) => {
      const now = new Date();
      const { row } = await this.loadOwnForWrite(manager, shopId, id);
      await this.validateInitialContext(manager, row, input.bankAccountId);
      if (!row.frontMediaId || !row.backMediaId)
        throw new BadRequestException(
          'Required owned identity documents are missing',
        );
      Object.assign(row, {
        bankAccountId: input.bankAccountId,
        documentNumber: input.identity.documentNumber,
        submittedAt: now,
        reason: null,
      });
      await manager.save(ShopKyc, row);
      await this.outboxService.record(manager, {
        eventType: EVENT_TYPES.SHOP_KYC_DECIDED,
        resourceId: row.id,
        payload: {
          kycId: row.id,
          shopId: row.shopId,
          applicantId: row.applicantId,
          action: SHOP_KYC_ACTION.SUBMITTED,
          sendEmail: false,
        },
      });
      return this.toView(row);
    });
  }

  decide(actorId: string, id: string, input: KycDecisionInput) {
    return this.kycRepository.manager.transaction(async (manager) => {
      const now = new Date();
      const row = await manager
        .createQueryBuilder(ShopKyc, 'a')
        .innerJoinAndSelect('a.shop', 'shop')
        .leftJoinAndSelect('a.frontMedia', 'frontMedia')
        .leftJoinAndSelect('a.backMedia', 'backMedia')
        .where('a.id = :id AND shop.status = :status', {
          id,
          status: ShopStatus.INACTIVE,
        })
        .getOneOrFail();
      if (actorId === row.applicantId)
        throw new ForbiddenException('An Admin cannot review their own KYC');
      const shop = row.shop;
      if (!row.submittedAt || !row.documentNumber)
        throw new ConflictException('Kyc is not awaiting review');

      if (input.outcome === SHOP_KYC_ACTION.APPROVED) {
        if (!row.bankAccountId)
          throw new BadRequestException(
            'Current Owner-confirmed bank account is required',
          );
        await this.validateInitialContext(manager, row, row.bankAccountId);
        shop.status = ShopStatus.ACTIVE;
        await manager.save(Shop, shop);
      }

      Object.assign(row, {
        submittedAt:
          input.outcome === SHOP_KYC_ACTION.APPROVED ? row.submittedAt : null,
        reviewedById: actorId,
        reviewedAt: now,
        reason: input.reason,
      });
      await manager.save(ShopKyc, row);
      await this.outboxService.record(manager, {
        eventType: EVENT_TYPES.SHOP_KYC_DECIDED,
        resourceId: row.id,
        payload: {
          kycId: row.id,
          shopId: row.shopId,
          applicantId: row.applicantId,
          action: input.outcome,
          sendEmail: true,
        },
      });
      return this.toView(row, true);
    });
  }

  attach(userId: string, shopId: string, kycId: string, input: KycUploadInput) {
    return this.kycRepository.manager.transaction(async (manager) => {
      const row = await manager.findOneOrFail(ShopKyc, {
        where: { id: kycId, shopId, shop: { status: ShopStatus.INACTIVE } },
      });
      const file = await this.mediaService.verifyMedia(
        manager,
        userId,
        input.mediaId,
        undefined,
        'private',
      );
      if (file.mediaType !== MediaType.IMAGE)
        throw new BadRequestException('Unsupported identity document type');
      const field =
        input.slot === IDENTITY_DOCUMENT_SLOT.FRONT
          ? 'frontMediaId'
          : 'backMediaId';
      const previousId = row[field];
      row[field] = file.id;
      await manager.save(ShopKyc, row);
      if (previousId)
        await manager.update(
          Media,
          { id: previousId },
          { isAttached: false, retiredAt: new Date() },
        );
      return {
        id: file.id,
        slot: input.slot,
        mimeType: file.mimeType,
        sizeBytes: file.sizeBytes,
      };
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

  private async loadOwnForWrite(
    manager: EntityManager,
    shopId: string,
    id: string,
  ) {
    const row = await manager
      .createQueryBuilder(ShopKyc, 'a')
      .innerJoinAndSelect('a.shop', 'shop')
      .leftJoinAndSelect('a.frontMedia', 'frontMedia')
      .leftJoinAndSelect('a.backMedia', 'backMedia')
      .where('a.id = :id AND a.shopId = :shopId AND shop.status = :status', {
        id,
        shopId,
        status: ShopStatus.INACTIVE,
      })
      .getOneOrFail();
    return { row, shop: row.shop };
  }

  private async validateInitialContext(
    manager: EntityManager,
    row: ShopKyc,
    bankAccountId: string,
  ) {
    const pickup = await manager.findOneBy(PickupLocation, {
      shopId: row.shopId,
    });
    if (!pickup)
      throw new BadRequestException('Shop pickup location is required');
    const bank = await manager.findOneBy(ShopBankAccount, {
      id: bankAccountId,
      shopId: row.shopId,
      confirmedBy: row.applicantId,
      deletedAt: IsNull(),
    });
    if (!bank)
      throw new BadRequestException(
        'Current Owner-confirmed bank account is required',
      );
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
