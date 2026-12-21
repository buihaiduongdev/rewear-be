import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DataSource, EntityManager } from 'typeorm';

import { SHIPMENT_STATUS } from '@/infrastructure/shipping/provider/ghn/constants/ghn.constant';
import { StorageService } from '@/infrastructure/storage';
import { MediaType } from '@/modules/media/enums';
import { MediaService } from '@/modules/media/media.service';
import {
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
} from '@/modules/order/constants/order.constant';
import { Order } from '@/modules/order/entities';
import {
  DELIVERY_VERIFICATION_STATES,
  requiresFulfillmentReview,
} from '@/modules/order/order-delivery-verification';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';
import { ShopSettlement } from '@/modules/shop-finance/entities/shop-settlement.entity';
import { User } from '@/modules/user/entities';

import { SHOP_LEDGER_TYPE } from './constants/cod-reconciliation.constant';
import { CodReceipt } from './entities/cod-receipt.entity';
import type {
  CodReceiptHistoryEntry,
  RecordCodReceiptInput,
} from './schemas/cod-receipt.schema';

export function receiptSums(
  query: ReturnType<EntityManager['createQueryBuilder']>,
) {
  return query
    .addSelect('COALESCE(SUM(receipt.cashAmount), 0)::int', 'cashReceived')
    .addSelect('COALESCE(SUM(receipt.feeDeducted), 0)::int', 'feeDeducted');
}

export type ReceiptTotals = { cashReceived: number; feeDeducted: number };

async function totals(manager: EntityManager, orderId: string) {
  return (await receiptSums(
    manager.createQueryBuilder(CodReceipt, 'receipt').select([]),
  )
    .where('receipt.orderId = :orderId', { orderId })
    .getRawOne<ReceiptTotals>())!;
}

export function matchesFullCodReceipt(
  expectedAmount: number,
  shipment: Pick<Shipment, 'codAmount' | 'carrierFee'>,
  { cashReceived, feeDeducted }: ReceiptTotals,
) {
  return (
    expectedAmount > 0 &&
    shipment.codAmount === expectedAmount &&
    cashReceived > 0 &&
    cashReceived + feeDeducted === expectedAmount &&
    feeDeducted <= (shipment.carrierFee ?? 0)
  );
}

export async function hasFullCodReceipt(
  manager: EntityManager,
  order: Order,
  shipment: Shipment,
) {
  if (order.total <= 0 || shipment.codAmount !== order.total) return false;
  return matchesFullCodReceipt(
    order.total,
    shipment,
    await totals(manager, order.id),
  );
}

@Injectable()
export class CodReceiptService {
  constructor(
    private readonly db: DataSource,
    private readonly mediaService: MediaService,
    private readonly storageService: StorageService,
  ) {}

  async list(offset: number) {
    const pageSize = ORDER_POLICY.SETTLEMENT_BATCH_SIZE;
    const rows = await receiptSums(
      this.db.manager
        .createQueryBuilder(Order, 'orders')
        .innerJoin(Shipment, 'shipment', 'shipment.orderId = orders.id')
        .leftJoin(CodReceipt, 'receipt', 'receipt.orderId = orders.id')
        .select('orders.id', 'orderId')
        .addSelect('orders.orderCode', 'orderCode')
        .addSelect('orders.shopName', 'shopName')
        .addSelect('shipment.orderCode', 'trackingCode')
        .addSelect('orders.deliveryObservedAt', 'deliveredAt')
        .addSelect('shipment.codAmount', 'expectedAmount'),
    )
      .where('orders.paymentMethod = :method', {
        method: ORDER_PAYMENT_METHOD.COD,
      })
      .andWhere('orders.status IN (:...states)', {
        states: DELIVERY_VERIFICATION_STATES,
      })
      .andWhere(
        'orders.deliveryObservedAt IS NOT NULL AND orders.carrierReturnedAt IS NULL',
      )
      .andWhere(
        'shipment.providerStatus = :delivered AND shipment.returnRequestedAt IS NULL',
        {
          delivered: SHIPMENT_STATUS.DELIVERED,
        },
      )
      .andWhere('shipment.codAmount = orders.total AND shipment.codAmount > 0')
      .andWhere(
        'NOT EXISTS (SELECT 1 FROM shop_settlements release WHERE release."orderId" = orders.id)',
      )
      .andWhere(
        'NOT EXISTS (SELECT 1 FROM shop_ledger_entries entry WHERE entry."orderId" = orders.id AND entry.type = :fundedType)',
        { fundedType: SHOP_LEDGER_TYPE.COD_FUNDED_HELD },
      )
      .groupBy('orders.id, shipment.id')
      .having(
        'COALESCE(SUM(receipt.cashAmount + receipt.feeDeducted), 0) < shipment.codAmount',
      )
      .orderBy('orders.createdAt', 'ASC')
      .addOrderBy('orders.id', 'ASC')
      .offset(offset)
      .limit(pageSize + 1)
      .getRawMany<
        ReceiptTotals & {
          orderId: string;
          orderCode: string;
          shopName: string;
          trackingCode: string | null;
          deliveredAt: Date | null;
          expectedAmount: number;
        }
      >();
    return {
      items: rows.slice(0, pageSize).map((row) => ({
        ...row,
        cashReceived: Number(row.cashReceived),
        feeDeducted: Number(row.feeDeducted),
        expectedAmount: Number(row.expectedAmount),
      })),
      nextOffset: rows.length > pageSize ? offset + pageSize : null,
    };
  }

  async listHistory(offset: number) {
    const pageSize = ORDER_POLICY.SETTLEMENT_BATCH_SIZE;
    const rows = await this.db.manager
      .createQueryBuilder(CodReceipt, 'receipt')
      .innerJoin('receipt.order', 'orders')
      .leftJoin(User, 'actor', 'actor.id = receipt.actorId')
      .select('receipt.id', 'id')
      .addSelect('receipt.orderId', 'orderId')
      .addSelect('orders.orderCode', 'orderCode')
      .addSelect('receipt.cashAmount', 'cashAmount')
      .addSelect('receipt.feeDeducted', 'feeDeducted')
      .addSelect('receipt.bankReference', 'bankReference')
      .addSelect('receipt.evidence', 'evidence')
      .addSelect('receipt."evidenceMediaId" IS NOT NULL', 'hasEvidenceImage')
      .addSelect('receipt.createdAt', 'recordedAt')
      .addSelect('receipt.actorId', 'actorId')
      .addSelect('actor.fullName', 'actorName')
      .orderBy('receipt.createdAt', 'DESC')
      .addOrderBy('receipt.id', 'DESC')
      .offset(offset)
      .limit(pageSize + 1)
      .getRawMany<
        Omit<CodReceiptHistoryEntry, 'recordedAt'> & { recordedAt: Date }
      >();

    return {
      items: rows.slice(0, pageSize).map((row) => ({
        ...row,
        cashAmount: Number(row.cashAmount),
        feeDeducted: Number(row.feeDeducted),
      })),
      nextOffset: rows.length > pageSize ? offset + pageSize : null,
    };
  }

  async downloadEvidence(id: string) {
    const receipt = await this.db.manager.findOneOrFail(CodReceipt, {
      where: { id },
      relations: { evidenceMedia: true },
    });
    const media = receipt.evidenceMedia;
    if (!media || media.retiredAt || media.visibility !== 'private') {
      throw new NotFoundException('COD receipt evidence image not found');
    }
    return this.storageService.createDownloadUrl(media.storageKey);
  }

  async record(actorId: string, orderId: string, input: RecordCodReceiptInput) {
    const evidenceMediaId = input.evidenceMediaId ?? null;
    return this.db.transaction(async (manager) => {
      const order = await manager.findOneOrFail(Order, {
        where: { id: orderId, paymentMethod: ORDER_PAYMENT_METHOD.COD },
        lock: { mode: 'pessimistic_write' },
      });
      const previous = await manager.findOneBy(CodReceipt, {
        orderId,
        bankReference: input.bankReference,
      });
      const current = await totals(manager, orderId);
      const summary = {
        orderId,
        orderCode: order.orderCode,
        shopName: order.shopName,
        deliveredAt: order.deliveryObservedAt,
        expectedAmount: order.total,
        ...current,
      };
      if (previous) {
        const matches =
          previous.cashAmount === input.cashAmount &&
          previous.feeDeducted === input.feeDeducted &&
          previous.evidence === input.evidence &&
          previous.evidenceMediaId === evidenceMediaId;
        if (!matches)
          throw new ConflictException(
            'This bank reference already records a different COD receipt',
          );
        return summary;
      }
      const shipment = await manager.findOneByOrFail(Shipment, { orderId });
      const eligible =
        order.deliveryObservedAt &&
        shipment.codAmount === order.total &&
        !requiresFulfillmentReview(order, shipment);
      if (!eligible || (await manager.existsBy(ShopSettlement, { orderId })))
        throw new ConflictException(
          'This order is not awaiting COD reconciliation',
        );
      const cashReceived = current.cashReceived + input.cashAmount;
      const feeDeducted = current.feeDeducted + input.feeDeducted;
      if (
        feeDeducted > (shipment.carrierFee ?? 0) ||
        cashReceived + feeDeducted > order.total
      )
        throw new ConflictException(
          'COD receipt exceeds the expected cash or verified carrier fee',
        );
      await this.verifyEvidenceImage(manager, actorId, evidenceMediaId);
      await manager.save(
        CodReceipt,
        manager.create(CodReceipt, { ...input, orderId, actorId }),
      );
      return {
        ...summary,
        trackingCode: shipment.orderCode,
        cashReceived,
        feeDeducted,
      };
    });
  }

  private async verifyEvidenceImage(
    manager: EntityManager,
    actorId: string,
    mediaId: string | null,
  ) {
    if (!mediaId) return;
    const media = await this.mediaService.verifyMedia(
      manager,
      actorId,
      mediaId,
      'private',
    );
    if (media.mediaType !== MediaType.IMAGE)
      throw new BadRequestException('COD receipt evidence must be an image');
  }
}
