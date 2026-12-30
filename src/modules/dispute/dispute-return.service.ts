import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';

import { DataSource, EntityManager } from 'typeorm';

import { ShippingService } from '@/infrastructure/shipping';
import { SHIPMENT_STATUS } from '@/infrastructure/shipping/provider/ghn/constants/ghn.constant';
import { shipmentPayloadSchema } from '@/infrastructure/shipping/provider/ghn/schemas/ghn-shipping.schema';
import { Order } from '@/modules/order/entities';
import { assertShopOrderManager } from '@/modules/order/order.service';
import { PickupLocation } from '@/modules/shipment/entities/pickup-location.entity';
import { Shipment } from '@/modules/shipment/entities/shipment.entity';

import {
  DISPUTE_DECISION_OUTCOME,
  DISPUTE_ISSUE_STATE,
  DISPUTE_POLICY,
  RETURN_BOOKING_INSTRUCTIONS,
  RETURN_POLICY,
  RETURN_STATE,
} from './constants/dispute.constant';
import { DisputeRefundService } from './dispute-refund.service';
import {
  assertDisputeParty,
  restoreDisputeCaseIfClear,
} from './dispute.service';
import { DisputeCase } from './entities/dispute-case.entity';
import { DisputeDecision } from './entities/dispute-decision.entity';
import { DisputeIssue } from './entities/dispute-issue.entity';
import { DisputeReturn } from './entities/dispute-return.entity';
import type {
  ReturnCarrierStatusInput,
  ReturnLabelInput,
  ReturnParcelInput,
} from './schemas/dispute.schema';

const GHN_RETURN_CANCELED =
  'GHN return shipment was canceled. Provide a new manual waybill.';

export function reverseReturnPayload(
  forward: Record<string, unknown>,
  clientCode: string,
  parcel: ReturnParcelInput,
) {
  const route: Record<string, unknown> = {};
  for (const [source, target] of [
    ['to', 'from'],
    ['from', 'to'],
  ]) {
    for (const suffix of [
      'name',
      'phone',
      'address',
      'province_name',
      'ward_name',
      'district_id',
      'ward_code',
    ]) {
      const value = forward[`${source}_${suffix}`];
      if (value !== undefined) route[`${target}_${suffix}`] = value;
    }
    for (const suffix of ['name', 'phone', 'address']) {
      if (
        typeof route[`${target}_${suffix}`] !== 'string' ||
        !String(route[`${target}_${suffix}`]).trim()
      ) {
        throw new ConflictException('Original shipment route requires review');
      }
    }
    const ids =
      Number.isSafeInteger(route[`${target}_district_id`]) &&
      Number(route[`${target}_district_id`]) > 0 &&
      typeof route[`${target}_ward_code`] === 'string' &&
      Boolean(route[`${target}_ward_code`]);
    const names = ['province_name', 'ward_name'].every(
      (suffix) =>
        typeof route[`${target}_${suffix}`] === 'string' &&
        Boolean(String(route[`${target}_${suffix}`]).trim()),
    );
    if (!ids && !names) {
      throw new ConflictException('Original shipment route requires review');
    }
    route[`is_new_${target}_address`] = !ids;
  }
  return shipmentPayloadSchema.parse({
    ...route,
    client_order_code: clientCode,
    payment_type_id: RETURN_POLICY.PAYMENT_TYPE,
    cod_amount: RETURN_POLICY.COD_AMOUNT,
    cod_failed_amount: RETURN_POLICY.COD_AMOUNT,
    insurance_value: RETURN_POLICY.DECLARED_VALUE,
    order_value: RETURN_POLICY.DECLARED_VALUE,
    weight: parcel.weightGrams,
    length: parcel.lengthCm,
    width: parcel.widthCm,
    height: parcel.heightCm,
    service_type_id:
      parcel.weightGrams < RETURN_POLICY.HEAVY_PARCEL_GRAMS
        ? RETURN_POLICY.STANDARD_SERVICE
        : RETURN_POLICY.HEAVY_SERVICE,
    required_note: 'KHONGCHOXEMHANG',
    content: RETURN_POLICY.CONTENT,
    items: [
      {
        name: RETURN_POLICY.CONTENT,
        quantity: 1,
        price: 0,
        weight: parcel.weightGrams,
        length: parcel.lengthCm,
        width: parcel.widthCm,
        height: parcel.heightCm,
      },
    ],
  });
}

@Injectable()
export class DisputeReturnService {
  private readonly logger = new Logger(DisputeReturnService.name);

  constructor(
    private readonly db: DataSource,
    private readonly shippingService: ShippingService,
    private readonly disputeRefundService: DisputeRefundService,
  ) {}

  private async lockOrderAndReturn(manager: EntityManager, id: string) {
    const existing = await manager.findOneByOrFail(DisputeReturn, { id });
    await manager.findOneOrFail(Order, {
      where: { id: existing.orderId },
      lock: { mode: 'pessimistic_write' },
    });
    return manager.findOneOrFail(DisputeReturn, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
  }

  async ensureReturn(
    manager: EntityManager,
    decision: DisputeDecision,
    issue: DisputeIssue,
    disputeCase: DisputeCase,
    autoIssueLabel = false,
  ) {
    if (decision.finalOutcome !== DISPUTE_DECISION_OUTCOME.REQUIRE_RETURN) {
      throw new ConflictException('Decision does not require item return');
    }
    const existing = await manager.findOneBy(DisputeReturn, {
      decisionId: decision.id,
    });
    if (existing) return existing;
    const now = new Date();
    const labelCode = autoIssueLabel
      ? `RET-${decision.id.replaceAll('-', '').slice(0, 8).toUpperCase()}`
      : null;
    return manager.save(
      DisputeReturn,
      manager.create(DisputeReturn, {
        decisionId: decision.id,
        orderId: disputeCase.orderId,
        productId: issue.productId,
        buyerId: disputeCase.buyerId,
        shopId: disputeCase.shopId,
        state: autoIssueLabel
          ? RETURN_STATE.AWAITING_HANDOVER
          : RETURN_STATE.WAITING_LABEL,
        labelCode,
        instructions: autoIssueLabel
          ? 'Pack the item securely and hand it over to the courier using this return tracking code.'
          : null,
        handoverBy: autoIssueLabel
          ? new Date(now.getTime() + RETURN_POLICY.HANDOVER_MS)
          : null,
        handoverAt: null,
        deliveredAt: null,
        readyAt: null,
      }),
    );
  }

  async simulateWebhookByLabel(
    labelCode: string,
    status: string,
  ): Promise<boolean> {
    const normalized = labelCode.trim();
    if (!normalized) return false;
    return this.db.transaction(async (manager) => {
      const existing = await manager.findOneBy(DisputeReturn, {
        labelCode: normalized,
      });
      if (!existing) return false;

      const row = await this.lockOrderAndReturn(manager, existing.id);
      if (
        row.state === RETURN_STATE.READY ||
        row.state === RETURN_STATE.EXPIRED
      ) {
        return true;
      }

      const now = new Date();
      if (
        status === SHIPMENT_STATUS.PICKED ||
        status === SHIPMENT_STATUS.DELIVERING
      ) {
        row.handoverAt ??= now;
        row.state = RETURN_STATE.IN_TRANSIT;
        await manager.save(row);
        return true;
      }

      if (
        status === SHIPMENT_STATUS.DELIVERED ||
        status === SHIPMENT_STATUS.RETURNED
      ) {
        row.handoverAt ??= now;
        row.deliveredAt ??= now;
        row.readyAt ??= now;
        row.state = RETURN_STATE.READY;
        await manager.save(row);
        await this.disputeRefundService.executeInTransaction(
          manager,
          row.decisionId,
          now,
        );
        return true;
      }

      return false;
    });
  }

  async read(userId: string, id: string, admin = false) {
    const manager = this.db.manager;
    const row = await manager.findOneByOrFail(DisputeReturn, { id });
    if (!admin) {
      await assertDisputeParty(manager, userId, row.orderId);
    }
    return row;
  }

  async createLabel(adminId: string, id: string, data: ReturnLabelInput) {
    const runner = this.db.createQueryRunner();
    const returnId = id.toLowerCase();
    const lockKey = `dispute-return-label:${returnId}`;
    try {
      const [{ locked }] = await runner.query(
        'SELECT pg_try_advisory_lock(hashtextextended($1, 0)) AS locked',
        [lockKey],
      );
      if (!locked) {
        throw new ConflictException(
          'A return label request is already in progress',
        );
      }
      try {
        // The shop pin commits before contacting GHN. Keep the label requests
        // serialized across that commit and the carrier response.
        return await this.createLabelUnderLock(
          runner.manager,
          adminId,
          returnId,
          data,
        );
      } finally {
        await runner.query(
          'SELECT pg_advisory_unlock(hashtextextended($1, 0))',
          [lockKey],
        );
      }
    } finally {
      await runner.release();
    }
  }

  private async createLabelUnderLock(
    manager: EntityManager,
    adminId: string,
    id: string,
    data: ReturnLabelInput,
  ) {
    if (data.waybillCode) {
      await this.assertManualWaybillAllowed(manager, id, data.waybillCode);
      return this.installLabel(
        manager,
        adminId,
        id,
        data.waybillCode,
        data.instructions,
      );
    }
    const booking = await this.prepareGhnBooking(manager, id, data.parcel);
    if (booking.existing) return booking.existing;
    if (booking.simulatedWaybill !== undefined) {
      return this.installLabel(
        manager,
        adminId,
        id,
        booking.simulatedWaybill,
        data.instructions,
      );
    }
    const { accountId, retry } = booking;
    const known = retry
      ? await this.findKnownGhnReturn(manager, id, accountId)
      : null;
    if (known?.status === SHIPMENT_STATUS.CANCEL) {
      throw new ConflictException(GHN_RETURN_CANCELED);
    }
    const waybill =
      known?.orderCode ?? (await this.createGhnWaybill(manager, booking));
    return this.installLabel(manager, adminId, id, waybill, data.instructions);
  }

  private async createGhnWaybill(
    manager: EntityManager,
    booking: {
      accountId: number;
      shopId: string;
      payload: Readonly<Record<string, unknown>>;
    },
  ) {
    const { accountId, shopId, payload } = booking;
    try {
      return (await this.shippingService.create(payload, accountId)).orderCode;
    } catch (error) {
      if (!(error instanceof ServiceUnavailableException)) throw error;
      const pickup = await manager.findOneBy(PickupLocation, { shopId });
      if (pickup?.ghnShopId && pickup.ghnShopId !== accountId) {
        throw new ConflictException(
          `This return is linked to original GHN shop ${accountId}. Verify the booking with GHN using that shop before issuing a different waybill.`,
        );
      }
      throw error;
    }
  }

  private async assertManualWaybillAllowed(
    manager: EntityManager,
    id: string,
    waybillCode: string,
  ) {
    const row = await manager.findOneByOrFail(DisputeReturn, { id });
    if (!row.labelCode && row.ghnBookingShopId !== null) {
      let canceledWaybill = row.ghnCanceledWaybillCode;
      if (!canceledWaybill) {
        const known = await this.findKnownGhnReturn(
          manager,
          id,
          row.ghnBookingShopId,
        );
        if (known?.status === SHIPMENT_STATUS.CANCEL) {
          canceledWaybill = known.orderCode;
        }
      }
      if (!canceledWaybill) {
        throw new ConflictException(
          'A GHN booking was started. Retry GHN booking to recover the tracking code.',
        );
      }
      if (waybillCode === canceledWaybill) {
        throw new ConflictException(GHN_RETURN_CANCELED);
      }
    }
  }

  private async findKnownGhnReturn(
    manager: EntityManager,
    id: string,
    accountId: number,
  ) {
    const known = await this.shippingService
      .query(id, accountId)
      .catch(() => null);
    if (
      known &&
      (known.clientCode !== id ||
        known.shopId !== accountId ||
        known.codAmount !== RETURN_POLICY.COD_AMOUNT ||
        known.paymentType !== RETURN_POLICY.PAYMENT_TYPE)
    ) {
      throw new ConflictException('GHN return shipment requires review');
    }
    if (known?.status === SHIPMENT_STATUS.CANCEL) {
      await manager.update(
        DisputeReturn,
        { id },
        { ghnCanceledWaybillCode: known.orderCode },
      );
    }
    return known;
  }

  private async prepareGhnBooking(
    session: EntityManager,
    id: string,
    parcel?: ReturnParcelInput,
  ) {
    return session.transaction(async (manager) => {
      const row = await this.lockOrderAndReturn(manager, id);
      if (row.labelCode) return { existing: row };
      if (row.state !== RETURN_STATE.WAITING_LABEL) {
        throw new ConflictException('Return is not waiting for label');
      }
      if (row.ghnCanceledWaybillCode) {
        throw new ConflictException(GHN_RETURN_CANCELED);
      }
      const forward = await manager.findOneByOrFail(Shipment, {
        orderId: row.orderId,
      });
      if (forward.payload?.simulated === true) {
        return {
          simulatedWaybill: `RET-${row.id.replaceAll('-', '').slice(0, 8).toUpperCase()}`,
        };
      }
      const resolvedParcel = parcel ?? forward.quotedParcel;
      if (!resolvedParcel) {
        throw new ConflictException('Original shipment parcel is missing');
      }
      const accountId = row.ghnBookingShopId ?? forward.carrierShopId;
      if (
        typeof accountId !== 'number' ||
        !Number.isSafeInteger(accountId) ||
        accountId <= 0
      ) {
        throw new ServiceUnavailableException('GHN_BOOKING_UNAVAILABLE');
      }
      const payload = reverseReturnPayload(
        forward.payload,
        row.id,
        resolvedParcel,
      );
      const retry = row.ghnBookingShopId !== null;
      if (!retry) {
        row.ghnBookingShopId = accountId;
        await manager.save(row);
      }
      return { accountId, payload, retry, shopId: row.shopId };
    });
  }

  private async installLabel(
    session: EntityManager,
    adminId: string,
    id: string,
    code: string,
    instructions: string | undefined,
  ) {
    return session.transaction(async (manager) => {
      const row = await this.lockOrderAndReturn(manager, id);
      if (row.labelCode) {
        if (row.labelCode === code) return row;
        throw new ConflictException('Return label already installed');
      }
      if (row.state !== RETURN_STATE.WAITING_LABEL) {
        throw new ConflictException('Return is not waiting for label');
      }
      const now = new Date();
      row.labelCode = code;
      row.labelIssuedBy = adminId;
      row.instructions = instructions ?? RETURN_BOOKING_INSTRUCTIONS;
      row.handoverBy = new Date(now.getTime() + RETURN_POLICY.HANDOVER_MS);
      row.state = RETURN_STATE.AWAITING_HANDOVER;
      return manager.save(row);
    });
  }

  async recordHandover(userId: string, id: string, admin = false) {
    return this.db.transaction(async (manager) => {
      const now = new Date();
      const row = await this.lockOrderAndReturn(manager, id);
      if (!admin && row.buyerId !== userId) {
        throw new ForbiddenException(
          'Only buyer or Admin can record return handover',
        );
      }
      if (row.state === RETURN_STATE.IN_TRANSIT) return row;
      if (row.state !== RETURN_STATE.AWAITING_HANDOVER || !row.labelCode) {
        throw new ConflictException('Return is not awaiting handover');
      }
      if (row.handoverBy && now > row.handoverBy) {
        await this.markExpired(manager, row);
        throw new ConflictException('Return handover window expired');
      }
      row.handoverAt = now;
      row.state = RETURN_STATE.IN_TRANSIT;
      return manager.save(row);
    });
  }

  async updateCarrierStatus(
    _adminId: string,
    id: string,
    data: ReturnCarrierStatusInput,
  ) {
    return this.db.transaction(async (manager) => {
      const now = new Date();
      const observedAt = data.observedAt ? new Date(data.observedAt) : now;
      const row = await this.lockOrderAndReturn(manager, id);
      if (!row.labelCode) {
        throw new ConflictException('Return label is not installed');
      }
      if (row.state === RETURN_STATE.EXPIRED) {
        throw new ConflictException('Return has already expired');
      }
      if (data.status === 'IN_TRANSIT') {
        if (row.handoverBy && observedAt > row.handoverBy && !row.handoverAt) {
          await this.markExpired(manager, row);
          throw new ConflictException('Return handover window expired');
        }
        row.handoverAt ??= observedAt;
        if (row.state === RETURN_STATE.AWAITING_HANDOVER) {
          row.state = RETURN_STATE.IN_TRANSIT;
        }
        return manager.save(row);
      }
      if (!row.handoverAt && row.handoverBy && observedAt > row.handoverBy) {
        await this.markExpired(manager, row);
        throw new ConflictException('Return handover window expired');
      }
      row.handoverAt ??= observedAt;
      row.deliveredAt = observedAt;
      row.readyAt = now;
      row.state = RETURN_STATE.READY;
      await manager.save(row);
      await this.disputeRefundService.executeInTransaction(
        manager,
        row.decisionId,
        now,
      );
      return row;
    });
  }

  async confirmReceipt(userId: string, id: string) {
    return this.db.transaction(async (manager) => {
      const now = new Date();
      const row = await this.lockOrderAndReturn(manager, id);
      await assertShopOrderManager(manager, userId, row.shopId);
      if (row.state === RETURN_STATE.READY) return row;
      if (
        (row.state !== RETURN_STATE.IN_TRANSIT &&
          row.state !== RETURN_STATE.AWAITING_HANDOVER) ||
        !row.labelCode
      ) {
        throw new ConflictException('Return is not in transit for receipt');
      }
      if (!row.handoverAt && row.handoverBy && now > row.handoverBy) {
        await this.markExpired(manager, row);
        throw new ConflictException('Return handover window expired');
      }
      row.handoverAt ??= now;
      row.deliveredAt ??= now;
      row.readyAt = now;
      row.state = RETURN_STATE.READY;
      await manager.save(row);
      await this.disputeRefundService.executeInTransaction(
        manager,
        row.decisionId,
        now,
      );
      return row;
    });
  }

  async expireDue() {
    const overdue = await this.db.manager
      .createQueryBuilder(DisputeReturn, 'r')
      .where('r.state = :state', { state: RETURN_STATE.AWAITING_HANDOVER })
      .andWhere('r.handoverAt IS NULL')
      .andWhere('r.handoverBy < clock_timestamp()')
      .select('r.id', 'id')
      .orderBy('r.id', 'ASC')
      .limit(DISPUTE_POLICY.BATCH_SIZE)
      .getRawMany<{ id: string }>();

    for (const candidate of overdue) {
      try {
        await this.db.transaction(async (manager) => {
          const now = new Date();
          const row = await this.lockOrderAndReturn(manager, candidate.id);
          if (
            row.state === RETURN_STATE.AWAITING_HANDOVER &&
            !row.handoverAt &&
            row.handoverBy &&
            now > row.handoverBy
          ) {
            await this.markExpired(manager, row);
          }
        });
      } catch (error) {
        this.logger.error({
          returnId: candidate.id,
          message:
            error instanceof Error ? error.message : 'Return expiry failed',
        });
      }
    }
  }

  private async markExpired(manager: EntityManager, row: DisputeReturn) {
    row.state = RETURN_STATE.EXPIRED;
    await manager.save(row);
    const decision = await manager.findOneByOrFail(DisputeDecision, {
      id: row.decisionId,
    });
    const issue = await manager.findOneOrFail(DisputeIssue, {
      where: { id: decision.issueId },
      lock: { mode: 'pessimistic_write' },
    });
    if (issue.status === DISPUTE_ISSUE_STATE.AWAITING_EXECUTION) {
      issue.status = DISPUTE_ISSUE_STATE.RESOLVED_NO_REFUND;
      await manager.save(issue);
      await restoreDisputeCaseIfClear(manager, issue.caseId);
    }
  }
}
