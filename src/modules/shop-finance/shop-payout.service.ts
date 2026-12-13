import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DataSource, EntityManager, In, IsNull } from 'typeorm';

import { businessDeadline } from '@/common/utils/business-calendar.util';
import { StorageService } from '@/infrastructure/storage';
import { Media } from '@/modules/media/entities';
import { MediaType } from '@/modules/media/enums';
import { MediaService } from '@/modules/media/media.service';
import { Shop } from '@/modules/shop/entities';
import { ShopStatus } from '@/modules/shop/enums';

import {
  ACTIVE_PAYOUT_STATUSES,
  PAYOUT_POLICY,
  PAYOUT_STATUS,
} from './constants/payout.constant';
import { ShopBankAccount, ShopPayout } from './entities';
import {
  type BankAccountInput,
  type PayoutFailureInput,
  type PayoutReceiptUploadTicketInput,
  type PayoutRequestInput,
  type PayoutStatus,
  type PayoutSuccessInput,
  type RecipientSnapshot,
} from './schemas/payout.schema';
import { readShopPayoutBalance } from './shop-finance.service';

export function assertExactTransfer(
  amount: number,
  recipient: RecipientSnapshot,
  result: RecipientSnapshot & { amount: number },
): void {
  if (
    amount !== result.amount ||
    recipient.bankCode !== result.bankCode ||
    recipient.accountNumber !== result.accountNumber ||
    recipient.accountName !== result.accountName
  )
    throw new ConflictException('Bank evidence does not match payout snapshot');
}

@Injectable()
export class ShopPayoutService {
  constructor(
    private readonly db: DataSource,
    private readonly mediaService: MediaService,
    private readonly storageService: StorageService,
  ) {}

  private async assertActiveRecipient(
    manager: EntityManager,
    payout: Pick<ShopPayout, 'shopId' | 'bankAccountId'>,
  ) {
    const shop = await manager.findOne(Shop, {
      where: { id: payout.shopId, status: ShopStatus.ACTIVE },
      lock: { mode: 'pessimistic_write' },
    });
    const bank = await manager.findOneBy(ShopBankAccount, {
      id: payout.bankAccountId,
      shopId: payout.shopId,
      deletedAt: IsNull(),
    });
    if (!shop || !bank)
      throw new ConflictException('Active Shop and bank account required');
    return bank;
  }

  private findForUpdate(manager: EntityManager, id: string, shopId?: string) {
    return manager.findOneOrFail(ShopPayout, {
      where: shopId ? { id, shopId } : { id },
      lock: { mode: 'pessimistic_write' },
    });
  }

  async ownerView(shopId: string) {
    const manager = this.db.manager;
    const [accounts, payouts] = await Promise.all([
      manager.find(ShopBankAccount, {
        where: { shopId, deletedAt: IsNull() },
        order: { createdAt: 'DESC' },
      }),
      manager.find(ShopPayout, {
        where: { shopId },
        order: { createdAt: 'DESC' },
        take: 100,
      }),
    ]);
    return {
      accounts,
      payouts: payouts.map(
        ({
          transferEvidence: _transferEvidence,
          transferEvidenceMediaId,
          ...payout
        }) => ({
          ...payout,
          hasTransferReceipt: Boolean(transferEvidenceMediaId),
        }),
      ),
    };
  }

  private async resolveReceiptUrl(media: Media | null | undefined) {
    if (!media || media.retiredAt) return null;
    if (media.visibility === 'private') {
      const signed = await this.storageService.createDownloadUrl(
        media.storageKey,
      );
      return signed.url;
    }
    return this.storageService.getPublicUrl(media.storageKey);
  }

  async createReceiptUploadTicket(
    actorId: string,
    data: PayoutReceiptUploadTicketInput,
  ) {
    const ticket = await this.mediaService.createUploadTicket(actorId, {
      mimeType: data.mimeType,
      sizeBytes: data.sizeBytes,
      visibility: 'private',
    });
    return {
      id: ticket.id,
      uploadUrl: ticket.uploadUrl,
      method: ticket.method,
      headers: ticket.headers,
    };
  }

  async getReceiptDownload(payoutId: string, shopId?: string) {
    const payout = await this.db.manager.findOneOrFail(ShopPayout, {
      where: shopId
        ? { id: payoutId, shopId, status: PAYOUT_STATUS.SUCCEEDED }
        : { id: payoutId },
      relations: { transferEvidenceMedia: true },
    });
    const media = payout.transferEvidenceMedia;
    if (!media || media.retiredAt) {
      throw new NotFoundException('Payout receipt not found');
    }
    if (media.visibility === 'private') {
      const signed = await this.storageService.createDownloadUrl(
        media.storageKey,
      );
      return {
        mediaId: media.id,
        url: signed.url,
        expiresAt: signed.expiresAt,
      };
    }
    return {
      mediaId: media.id,
      url: this.storageService.getPublicUrl(media.storageKey),
      expiresAt: null,
    };
  }

  async adminView() {
    const manager = this.db.manager;
    const payouts = await manager.find(ShopPayout, {
      order: { createdAt: 'DESC' },
      take: 100,
    });
    const mediaIds = [
      ...new Set(
        payouts
          .map((row) => row.transferEvidenceMediaId)
          .filter((id): id is string => Boolean(id)),
      ),
    ];
    const mediaRows = mediaIds.length
      ? await manager.find(Media, { where: { id: In(mediaIds) } })
      : [];
    const mediaById = new Map(mediaRows.map((row) => [row.id, row]));
    const enriched = await Promise.all(
      payouts.map(async (payout) => ({
        ...payout,
        transferEvidenceUrl: payout.transferEvidenceMediaId
          ? await this.resolveReceiptUrl(
              mediaById.get(payout.transferEvidenceMediaId),
            )
          : null,
      })),
    );
    return { payouts: enriched };
  }

  async saveBank(
    userId: string,
    shopId: string,
    data: BankAccountInput,
    id?: string,
  ) {
    return this.db.transaction(async (manager) => {
      const now = new Date();
      await manager.findOne(Shop, {
        where: { id: shopId },
        lock: { mode: 'pessimistic_write' },
      });
      const existing = id
        ? await manager.findOneByOrFail(ShopBankAccount, {
            id,
            shopId,
            deletedAt: IsNull(),
          })
        : null;
      if (data.isDefault)
        await manager.update(
          ShopBankAccount,
          { shopId, isDefault: true },
          { isDefault: false },
        );
      const bank = existing ?? manager.create(ShopBankAccount, { shopId });
      manager.merge(ShopBankAccount, bank, {
        bankCode: data.bankCode,
        accountNumber: data.accountNumber,
        accountName: data.accountName,
        isDefault: data.isDefault,
        confirmedBy: userId,
        confirmedAt: now,
      });
      return manager.save(bank);
    });
  }

  async deleteBank(shopId: string, id: string) {
    return this.db.transaction(async (manager) => {
      const bank = await manager.findOneOrFail(ShopBankAccount, {
        where: { id, shopId, deletedAt: IsNull() },
        lock: { mode: 'pessimistic_write' },
      });
      bank.deletedAt = new Date();
      bank.isDefault = false;
      await manager.save(bank);
      return { deleted: true };
    });
  }

  async request(userId: string, shopId: string, data: PayoutRequestInput) {
    return this.db.transaction(async (manager) => {
      const now = new Date();
      const bank = await this.assertActiveRecipient(manager, {
        shopId,
        bankAccountId: data.bankAccountId,
      });
      const replay = await manager.findOneBy(ShopPayout, {
        shopId,
        requestId: data.requestId,
      });
      if (replay) {
        if (
          replay.amount !== data.amount ||
          replay.bankAccountId !== data.bankAccountId
        )
          throw new ConflictException('Request ID already used');
        return replay;
      }
      if (
        await manager.existsBy(ShopPayout, {
          shopId,
          status: In([...ACTIVE_PAYOUT_STATUSES]),
        })
      )
        throw new ConflictException('Shop already has an active payout');
      const funds = await readShopPayoutBalance(manager, shopId);
      if (data.amount > funds.available)
        throw new ConflictException('Insufficient available balance');
      return manager.save(
        ShopPayout,
        manager.create(ShopPayout, {
          shopId,
          ownerId: userId,
          requestId: data.requestId,
          amount: data.amount,
          bankAccountId: bank.id,
          status: PAYOUT_STATUS.PENDING,
          recipientSnapshot: {
            bankCode: bank.bankCode,
            accountNumber: bank.accountNumber,
            accountName: bank.accountName,
          },
          createdAt: now,
          dueAt: businessDeadline(now, PAYOUT_POLICY.SLA_BUSINESS_DAYS),
        }),
      );
    });
  }

  async start(id: string) {
    return this.db.transaction(async (manager) => {
      const payout = await this.findForUpdate(manager, id);
      if (payout.status !== PAYOUT_STATUS.PENDING)
        throw new ConflictException('Only pending payouts can start');
      await this.assertActiveRecipient(manager, payout);
      const funds = await readShopPayoutBalance(
        manager,
        payout.shopId,
        payout.id,
      );
      if (payout.amount > funds.available)
        throw new ConflictException('Insufficient available balance');
      payout.status = PAYOUT_STATUS.PROCESSING;
      payout.processedAt = new Date();
      return manager.save(payout);
    });
  }

  async cancel(shopId: string, id: string) {
    return this.finishPending(
      id,
      PAYOUT_STATUS.CANCELLED,
      'Cancelled by Owner',
      shopId,
    );
  }

  async reject(id: string, reason: string) {
    return this.finishPending(id, PAYOUT_STATUS.REJECTED, reason);
  }

  private async finishPending(
    id: string,
    status: PayoutStatus,
    reason: string,
    shopId?: string,
  ) {
    return this.db.transaction(async (manager) => {
      const payout = await this.findForUpdate(manager, id, shopId);
      if (payout.status !== PAYOUT_STATUS.PENDING)
        throw new ConflictException(
          'Only pending payouts can be cancelled or rejected',
        );
      payout.status = status;
      payout.reason = reason;
      return manager.save(payout);
    });
  }

  async fail(id: string, data: PayoutFailureInput) {
    return this.db.transaction(async (manager) => {
      const payout = await this.findForUpdate(manager, id);
      if (payout.status !== PAYOUT_STATUS.PROCESSING)
        throw new ConflictException('Only processing payouts can fail');
      payout.status = PAYOUT_STATUS.FAILED;
      payout.reason = data.reason;
      payout.transferEvidence = data.evidence;
      payout.completedAt = new Date();
      return manager.save(payout);
    });
  }

  private assertIdempotentSucceed(
    payout: ShopPayout,
    data: PayoutSuccessInput,
    requestedMediaId: string | null,
  ) {
    const mismatch =
      payout.bankReference !== data.bankReference ||
      payout.transferEvidence !== data.evidence ||
      (payout.transferEvidenceMediaId ?? null) !== requestedMediaId ||
      payout.bankTransferredAt?.getTime() !==
        new Date(data.transferredAt).getTime();
    if (mismatch) throw new ConflictException('Conflicting bank result');
  }

  private async verifyReceiptMedia(
    manager: EntityManager,
    actorId: string,
    mediaId: string | null,
  ): Promise<Media | null> {
    if (!mediaId) return null;
    const media = await this.mediaService.verifyMedia(
      manager,
      actorId,
      mediaId,
      'private',
    );
    if (media.mediaType !== MediaType.IMAGE) {
      throw new BadRequestException('Payout UNC receipt must be an image file');
    }
    return media;
  }

  async succeed(actorId: string, id: string, data: PayoutSuccessInput) {
    const { payout, media } = await this.db.transaction(async (manager) => {
      const now = new Date();
      const payout = await this.findForUpdate(manager, id);
      assertExactTransfer(payout.amount, payout.recipientSnapshot, data);
      if (new Date(data.transferredAt) > now)
        throw new ConflictException('Transfer time cannot be in the future');
      const requestedMediaId = data.transferEvidenceMediaId ?? null;
      if (payout.status === PAYOUT_STATUS.SUCCEEDED) {
        this.assertIdempotentSucceed(payout, data, requestedMediaId);
        const existingMedia = payout.transferEvidenceMediaId
          ? await manager.findOneBy(Media, {
              id: payout.transferEvidenceMediaId,
            })
          : null;
        return { payout, media: existingMedia };
      }
      if (
        payout.status !== PAYOUT_STATUS.PROCESSING &&
        payout.status !== PAYOUT_STATUS.FAILED
      )
        throw new ConflictException('Transfer must have started');

      const attachedMedia = await this.verifyReceiptMedia(
        manager,
        actorId,
        requestedMediaId,
      );
      payout.status = PAYOUT_STATUS.SUCCEEDED;
      payout.bankReference = data.bankReference;
      payout.bankTransferredAt = new Date(data.transferredAt);
      payout.transferEvidence = data.evidence;
      payout.transferEvidenceMediaId = attachedMedia?.id ?? null;
      payout.completedAt = now;
      const saved = await manager.save(payout);
      return { payout: saved, media: attachedMedia };
    });

    return {
      ...payout,
      transferEvidenceUrl: await this.resolveReceiptUrl(media),
    };
  }
}
