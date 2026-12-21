import { randomUUID } from 'node:crypto';

import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';

import { DataSource, EntityManager, In } from 'typeorm';

import {
  type CarrierShipmentSnapshot,
  ShippingService,
} from '@/infrastructure/shipping';
import {
  IN_TRANSIT_SHIPMENT_STATUSES,
  INCIDENT_SHIPMENT_STATUSES,
  RETURN_SHIPMENT_STATUSES,
  SHIPMENT_STATUS,
} from '@/infrastructure/shipping/provider/ghn/constants/ghn.constant';
import { hasFullCodReceipt } from '@/modules/cod/cod-receipt.service';
import { CodReceipt } from '@/modules/cod/entities/cod-receipt.entity';
import { DisputeReturnService } from '@/modules/dispute/dispute-return.service';
import { OutboxService } from '@/modules/event/outbox.service';
import {
  ORDER_CANCEL_STATE,
  ORDER_EVENT_ACTION,
  ORDER_PAYMENT_METHOD,
  ORDER_POLICY,
  ORDER_STATUS,
} from '@/modules/order/constants/order.constant';
import { Order, OrderEvent } from '@/modules/order/entities';
import { recordOrderEvent } from '@/modules/order/order-event.helper';
import { resolveOrderHeldCredit } from '@/modules/order/order-funding.service';
import { OrderSettlementService } from '@/modules/order/order-settlement.service';
import { OrderService } from '@/modules/order/order.service';
import type {
  OrderCancelState,
  OrderState,
} from '@/modules/order/schemas/order.schema';
import { Product } from '@/modules/product/entities';
import { ProductStatus } from '@/modules/product/enums';
import { ShopSettlement } from '@/modules/shop-finance/entities/shop-settlement.entity';

import {
  FULFILLMENT_POLICY,
  SHIPMENT_RECOVERY_ACTION,
  SHIPMENT_REVIEW_REASON,
  SHIPMENT_STATE,
} from './constants/shipment.constant';
import { PickupLocation } from './entities/pickup-location.entity';
import { Shipment } from './entities/shipment.entity';
import {
  buildCarrierQuoteInput,
  type GhnSimulateBookInput,
  type GhnWebhookInput,
  type ShipmentCreateInput,
  toShipmentResponse,
} from './schemas/shipment.schema';

const incidentStatuses = new Set<string>(INCIDENT_SHIPMENT_STATUSES);
const inTransit = new Set<string>(IN_TRANSIT_SHIPMENT_STATUSES);
const returning = new Set<string>(RETURN_SHIPMENT_STATUSES);
const bookingBlockedCancelStates: readonly OrderCancelState[] = [
  ORDER_CANCEL_STATE.APPROVED,
  ORDER_CANCEL_STATE.CLOSED,
];
const deliveryTerminalStatuses: readonly OrderState[] = [
  ORDER_STATUS.CANCELLED,
  ORDER_STATUS.COMPLETED,
  ORDER_STATUS.DISPUTE,
  ORDER_STATUS.RETURNS,
];
const returnTerminalStatuses: readonly OrderState[] = [
  ...deliveryTerminalStatuses,
  ORDER_STATUS.DELIVERED,
];

@Injectable()
export class ShipmentService {
  private readonly logger = new Logger(ShipmentService.name);

  constructor(
    private readonly db: DataSource,
    private readonly orderService: OrderService,
    private readonly carrier: ShippingService,
    private readonly outboxService: OutboxService,
    @Optional() private readonly disputeReturnService?: DisputeReturnService,
    @Optional()
    private readonly orderSettlementService?: OrderSettlementService,
  ) {}

  private assertBookable(order: Order, now: Date) {
    const bookingBlocked =
      order.status !== ORDER_STATUS.PREPARING ||
      (order.cancelState &&
        bookingBlockedCancelStates.includes(order.cancelState));
    if (bookingBlocked)
      throw new ConflictException(
        'Order cannot be booked while cancellation or shipment is in progress',
      );
    const handoverExpired =
      order.paymentMethod === ORDER_PAYMENT_METHOD.COD &&
      (!order.handoverBy ||
        order.handoverBy <= now ||
        order.handoverReviewRequired);
    if (handoverExpired)
      throw new ConflictException('Order handover deadline has expired');
  }

  async create(
    _userId: string,
    shopId: string,
    id: string,
    input: ShipmentCreateInput,
  ) {
    const prepared = await this.prepareBooking(shopId, id, input);
    if ('existing' in prepared && prepared.existing)
      return toShipmentResponse(prepared.existing);
    const { order: preparedOrder, carrierInput, clientId } = prepared;
    if (!preparedOrder || !carrierInput || !clientId)
      throw new ConflictException('Shipment preparation failed');
    const codAmount =
      preparedOrder.paymentMethod === ORDER_PAYMENT_METHOD.COD
        ? preparedOrder.total
        : 0;
    const payload = await this.carrier.prepare(
      carrierInput,
      codAmount,
      clientId,
    );
    const saved = await this.db.transaction(async (manager) => {
      const order = await manager.findOneOrFail(Order, {
        where: { id, shopId },
        lock: { mode: 'pessimistic_write' },
      });
      const existing = await manager.findOneBy(Shipment, { orderId: id });
      if (existing) return { row: existing, send: false };
      const now = new Date();
      this.assertBookable(order, now);
      const row = await manager.save(
        Shipment,
        manager.create(Shipment, {
          id: clientId,
          orderId: id,
          input: carrierInput,
          quotedParcel: prepared.quotedParcel,
          payload: { ...payload },
          codAmount,
          state: SHIPMENT_STATE.CREATING,
          nextQueryAt: new Date(
            now.getTime() + FULFILLMENT_POLICY.QUERY_LEASE_MS,
          ),
        }),
      );
      return { row, send: true };
    });
    if (!saved.send) return toShipmentResponse(saved.row);
    await this.submitBooking(saved.row);
    return toShipmentResponse(
      await this.db
        .getRepository(Shipment)
        .findOneByOrFail({ id: saved.row.id }),
    );
  }

  private async submitBooking(shipment: Shipment) {
    try {
      const response = await this.carrier.create(
        shipment.payload,
        shipment.carrierShopId,
      );
      await this.db.transaction(async (manager) => {
        const row = await manager.findOneOrFail(Shipment, {
          where: { id: shipment.id },
          lock: { mode: 'pessimistic_write' },
        });
        if (row.orderCode && row.orderCode !== response.orderCode) {
          row.reviewReason = SHIPMENT_REVIEW_REASON.CARRIER_REFERENCE_MISMATCH;
        } else {
          row.orderCode = response.orderCode;
          row.carrierFee = response.fee;
          if (
            row.state === SHIPMENT_STATE.CREATING ||
            row.state === SHIPMENT_STATE.UNKNOWN
          ) {
            row.state = SHIPMENT_STATE.BOOKED;
          }
        }
        row.nextQueryAt = new Date();
        await manager.save(row);
      });
    } catch (error) {
      this.logger.warn({
        shipmentId: shipment.id,
        carrierShopId: shipment.carrierShopId,
        error: error instanceof Error ? error.message : String(error),
        message: 'GHN shipment booking failed; marked UNKNOWN for retry',
      });
      await this.db
        .getRepository(Shipment)
        .update(
          { id: shipment.id, state: SHIPMENT_STATE.CREATING },
          { state: SHIPMENT_STATE.UNKNOWN },
        );
    }
  }

  private async prepareBooking(
    shopId: string,
    id: string,
    input: ShipmentCreateInput,
  ) {
    return this.db.transaction(async (manager) => {
      const order = await manager.findOneOrFail(Order, {
        where: { id, shopId },
        lock: { mode: 'pessimistic_read' },
      });
      const existing = await manager.findOneBy(Shipment, { orderId: id });
      if (existing) return { existing };
      this.assertBookable(order, new Date());
      const pickup = await manager.findOneBy(PickupLocation, { shopId });
      const { input: quotedInput, reason } = buildCarrierQuoteInput(
        order,
        pickup,
      );
      if (!quotedInput || reason)
        throw new ConflictException('Valid pickup and parcel are required');
      const original = quotedInput.parcel;
      return {
        order,
        clientId: randomUUID(),
        carrierInput: { ...quotedInput, parcel: input.parcel ?? original },
        quotedParcel: original,
      };
    });
  }

  async buyerView(buyerId: string, orderId: string) {
    await this.db
      .getRepository(Order)
      .findOneByOrFail({ id: orderId, buyerId });
    return toShipmentResponse(
      await this.db.getRepository(Shipment).findOneByOrFail({ orderId }),
    );
  }

  async shopView(_userId: string, shopId: string, orderId: string) {
    await this.db.getRepository(Order).findOneByOrFail({ id: orderId, shopId });
    return toShipmentResponse(
      await this.db.getRepository(Shipment).findOneByOrFail({ orderId }),
    );
  }

  async label(_userId: string, shopId: string, orderId: string) {
    const order = await this.db
      .getRepository(Order)
      .findOneByOrFail({ id: orderId, shopId });
    this.assertBookable(order, new Date());
    const row = await this.db
      .getRepository(Shipment)
      .findOneByOrFail({ orderId });
    if (!row.orderCode || row.state !== SHIPMENT_STATE.BOOKED)
      throw new ConflictException('Confirmed carrier booking is required');
    return this.carrier.print(row.orderCode, row.carrierShopId);
  }

  async webhook(input: GhnWebhookInput) {
    const row = await this.db.getRepository(Shipment).findOne({
      where: input.ClientOrderCode
        ? [{ id: input.ClientOrderCode }, { orderCode: input.OrderCode }]
        : { orderCode: input.OrderCode },
    });
    if (!row) {
      if (this.disputeReturnService) {
        const returnSynced =
          await this.disputeReturnService.simulateWebhookByLabel(
            input.OrderCode,
            input.Status,
          );
        return { synced: returnSynced };
      }
      return { synced: false };
    }
    if (input.Status === SHIPMENT_STATUS.CANCEL) {
      await this.reconcile(row.id);
      const updated = await this.db
        .getRepository(Shipment)
        .findOneByOrFail({ id: row.id });
      return { synced: updated.state === SHIPMENT_STATE.CANCELLED };
    }
    const now = new Date().toISOString();
    const codDelivered =
      input.Status === SHIPMENT_STATUS.DELIVERED && row.codAmount > 0;
    await this.apply(
      row.id,
      {
        orderCode: row.orderCode ?? input.OrderCode,
        clientCode: row.id,
        shopId: row.carrierShopId ?? 0,
        status: input.Status,
        updatedAt: now,
        codAmount: row.codAmount,
        paymentType: 1,
        codCollected: codDelivered,
        codTransferred: codDelivered,
        collectedAt: codDelivered ? now : null,
        transferredAt: codDelivered ? now : null,
      },
      input.Evidence,
    );
    return { synced: true };
  }

  async simulateSettle(input: GhnSimulateBookInput) {
    if (!this.orderSettlementService) {
      throw new ConflictException('Order settlement service unavailable');
    }
    const orderCode = input.orderCode.trim().toUpperCase();
    const prepared = await this.db.transaction(async (manager) => {
      const order = await manager.findOne(Order, {
        where: { orderCode },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) throw new NotFoundException(`Order ${orderCode} not found`);

      const existing = await manager.findOneBy(ShopSettlement, {
        orderId: order.id,
      });
      if (existing) {
        return {
          orderId: order.id,
          orderCode: order.orderCode,
          alreadySettled: true,
          settledAmount: existing.amount,
        };
      }

      if (
        order.status !== ORDER_STATUS.DELIVERED &&
        order.status !== ORDER_STATUS.COMPLETED
      ) {
        throw new ConflictException(
          `Order ${orderCode} must be delivered or completed before settling (current: ${order.status})`,
        );
      }
      const shipment = await manager.findOneBy(Shipment, { orderId: order.id });
      if (!shipment) {
        throw new ConflictException(`Order ${orderCode} has no shipment`);
      }

      const now = new Date();
      order.deliveryObservedAt = new Date(
        now.getTime() - ORDER_POLICY.DISPUTE_WINDOW_MS - 60_000,
      );
      order.disputeDeadlineAt = new Date(now.getTime() - 60_000);
      await manager.save(order);

      if (order.paymentMethod === ORDER_PAYMENT_METHOD.COD) {
        shipment.codCollectedAt ??= now;
        shipment.carrierTransferredAt ??= now;
        await manager.save(shipment);
        if (!(await hasFullCodReceipt(manager, order, shipment))) {
          await manager.save(
            CodReceipt,
            manager.create(CodReceipt, {
              orderId: order.id,
              actorId: order.buyerId,
              cashAmount: order.subtotal,
              feeDeducted: order.shippingFee,
              bankReference: `SIM-COD-${order.orderCode}`,
              evidence: 'Simulated 72h settlement COD reconciliation',
              evidenceMediaId: null,
            }),
          );
        }
      }

      return {
        orderId: order.id,
        orderCode: order.orderCode,
        alreadySettled: false,
        settledAmount: 0,
      };
    });

    if (prepared.alreadySettled) {
      return {
        orderCode: prepared.orderCode,
        settledAmount: prepared.settledAmount,
        alreadySettled: true,
      };
    }

    const release = await this.orderSettlementService.settleOrder(
      prepared.orderId,
    );
    if (!release) {
      throw new ConflictException(
        `Order ${prepared.orderCode} could not be settled (check for open disputes or missing funding)`,
      );
    }
    return {
      orderCode: prepared.orderCode,
      settledAmount: release.amount,
      alreadySettled: false,
    };
  }

  async simulateBook(input: GhnSimulateBookInput) {
    return this.db.transaction(async (manager) => {
      const order = await manager.findOne(Order, {
        where: { orderCode: input.orderCode },
        lock: { mode: 'pessimistic_write' },
      });
      if (!order) {
        throw new NotFoundException(`Order ${input.orderCode} not found`);
      }
      if (order.status !== ORDER_STATUS.PREPARING) {
        throw new ConflictException(
          `Order ${order.orderCode} must be in preparing status (current: ${order.status})`,
        );
      }

      const existing = await manager.findOneBy(Shipment, { orderId: order.id });
      if (existing?.state === SHIPMENT_STATE.BOOKED && existing.orderCode) {
        return {
          orderCode: order.orderCode,
          trackingCode: existing.orderCode,
          alreadyBooked: true,
        };
      }

      const now = new Date();
      const trackingCode = `SIM-${order.orderCode.replace(/^RW-/, '')}`;
      if (existing) {
        existing.state = SHIPMENT_STATE.BOOKED;
        existing.orderCode = trackingCode;
        existing.providerStatus = SHIPMENT_STATUS.READY_TO_PICK;
        existing.providerUpdatedAt = now;
        existing.reviewReason = null;
        existing.nextQueryAt = null;
        existing.carrierFee = existing.carrierFee ?? order.shippingFee;
        existing.payload = { ...existing.payload, simulated: true };
        await manager.save(existing);
      } else {
        const fallbackParcel = {
          weightGrams: 500,
          lengthCm: 20,
          widthCm: 20,
          heightCm: 10,
        };
        const codAmount =
          order.paymentMethod === ORDER_PAYMENT_METHOD.COD ? order.total : 0;
        const row = manager.create(Shipment, {
          id: randomUUID(),
          orderId: order.id,
          state: SHIPMENT_STATE.BOOKED,
          orderCode: trackingCode,
          payload: { simulated: true },
          input: {
            from: {
              name: 'Demo Shop',
              phone: '0900000000',
              addressLine1: 'Demo Pickup',
              countryCode: 'VN',
              provinceId: order.address.provinceId,
              provinceName: order.address.provinceName,
              districtId: order.address.districtId,
              districtName: order.address.districtName,
              wardCode: order.address.wardCode,
              wardName: order.address.wardName,
            },
            to: {
              name: order.address.recipientName,
              phone: order.address.phone,
              addressLine1: order.address.addressLine1,
              countryCode: order.address.countryCode,
              provinceId: order.address.provinceId,
              provinceName: order.address.provinceName,
              districtId: order.address.districtId,
              districtName: order.address.districtName,
              wardCode: order.address.wardCode,
              wardName: order.address.wardName,
            },
            parcel: fallbackParcel,
            value: order.subtotal,
          },
          quotedParcel: fallbackParcel,
          codAmount,
          carrierFee: order.shippingFee,
          providerStatus: SHIPMENT_STATUS.READY_TO_PICK,
          providerUpdatedAt: now,
          nextQueryAt: null,
          reviewReason: null,
        });
        await manager.save(row);
      }

      return {
        orderCode: order.orderCode,
        trackingCode,
        alreadyBooked: false,
      };
    });
  }

  async reconcile(id: string) {
    const lease = await this.db.transaction(async (manager) => {
      const row = await manager.findOneOrFail(Shipment, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      const now = new Date();
      if (row.state === SHIPMENT_STATE.CANCELLED) {
        if (row.nextQueryAt) {
          row.nextQueryAt = null;
          await manager.save(row);
        }
        return null;
      }
      if (!row.nextQueryAt || row.nextQueryAt > now) return null;
      row.nextQueryAt = new Date(
        now.getTime() + FULFILLMENT_POLICY.QUERY_LEASE_MS,
      );
      await manager.save(row);
      return row;
    });
    if (!lease) return;
    try {
      const cancellationWaybill =
        lease.state === SHIPMENT_STATE.CANCEL_PENDING
          ? (lease.orderCode ?? undefined)
          : undefined;
      let snapshot = await this.carrier.query(
        id,
        lease.carrierShopId,
        cancellationWaybill,
      );
      const cancellation = await this.apply(id, snapshot);
      if (
        cancellation &&
        snapshot.status !== SHIPMENT_STATUS.CANCEL &&
        snapshot.status !== SHIPMENT_STATUS.RETURNED
      ) {
        if (cancellation === SHIPMENT_RECOVERY_ACTION.RETURN)
          await this.carrier.requestReturn(
            snapshot.orderCode,
            lease.carrierShopId,
          );
        else await this.carrier.cancel(snapshot.orderCode, lease.carrierShopId);
        snapshot = await this.carrier.query(
          id,
          lease.carrierShopId,
          cancellation === SHIPMENT_RECOVERY_ACTION.CANCEL
            ? snapshot.orderCode
            : cancellationWaybill,
        );
        await this.apply(id, snapshot);
      }
    } catch {
      /* Retry on next sync pass without creating a duplicate reference. */
    }
  }

  private async apply(
    id: string,
    snapshot: CarrierShipmentSnapshot,
    evidence?: string,
  ) {
    return this.db.transaction(async (manager) => {
      const target = await manager.findOneByOrFail(Shipment, { id });
      const order = await manager.findOneOrFail(Order, {
        where: { id: target.orderId },
        lock: { mode: 'pessimistic_write' },
      });
      const row = await manager.findOneOrFail(Shipment, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      const now = new Date();
      const updatedAt = new Date(snapshot.updatedAt);
      const isSimulated = row.payload?.simulated === true;
      row.nextQueryAt = isSimulated
        ? null
        : new Date(now.getTime() + FULFILLMENT_POLICY.QUERY_INTERVAL_MS);
      const carrierDataMismatch = this.hasCarrierDataMismatch(
        row,
        snapshot,
        now,
        updatedAt,
      );
      if (carrierDataMismatch) {
        row.reviewReason = SHIPMENT_REVIEW_REASON.CARRIER_DATA_MISMATCH;
        await manager.save(row);
        return false;
      }
      if (row.providerUpdatedAt && updatedAt < row.providerUpdatedAt) {
        await manager.save(row);
        return false;
      }
      this.observeCarrierSnapshot(row, order, snapshot, now, updatedAt);
      await this.applyCarrierStatus(
        manager,
        row,
        order,
        snapshot,
        now,
        evidence,
      );
      this.updateReconciliationSchedule(row, order, now);
      await manager.save(order);
      await manager.save(row);
      return this.getRecoveryAction(row, order, snapshot);
    });
  }

  private async applyCarrierStatus(
    manager: EntityManager,
    row: Shipment,
    order: Order,
    snapshot: CarrierShipmentSnapshot,
    now: Date,
    evidence?: string,
  ) {
    if (
      snapshot.status === SHIPMENT_STATUS.DELIVERED &&
      !deliveryTerminalStatuses.includes(order.status)
    ) {
      await this.markDelivered(manager, row, order, now, evidence);
    } else if (
      returning.has(snapshot.status) &&
      !returnTerminalStatuses.includes(order.status)
    ) {
      order.status = ORDER_STATUS.RETURNS;
      row.reviewReason ??=
        SHIPMENT_REVIEW_REASON.RETURN_REQUIRES_RECONCILIATION;
      if (snapshot.status === SHIPMENT_STATUS.RETURNED)
        order.carrierReturnedAt ??= now;
      await this.event(manager, order.id, ORDER_EVENT_ACTION.RETURNING, now);
    } else if (
      inTransit.has(snapshot.status) &&
      order.status === ORDER_STATUS.PREPARING
    ) {
      order.status = ORDER_STATUS.SHIPPING;
      await this.event(manager, order.id, ORDER_EVENT_ACTION.SHIPPING, now);
    } else if (snapshot.status === SHIPMENT_STATUS.CANCEL) {
      await this.applyCarrierCancellation(manager, row, order, now);
    } else if (incidentStatuses.has(snapshot.status)) {
      row.reviewReason = SHIPMENT_REVIEW_REASON.CARRIER_INCIDENT;
    }
  }

  private observeCarrierSnapshot(
    row: Shipment,
    order: Order,
    snapshot: CarrierShipmentSnapshot,
    now: Date,
    updatedAt: Date,
  ) {
    row.orderCode = snapshot.orderCode;
    const isStaleReadyToPick =
      snapshot.status === SHIPMENT_STATUS.READY_TO_PICK &&
      (Boolean(row.pickedObservedAt) ||
        Boolean(order.deliveryObservedAt) ||
        order.status !== ORDER_STATUS.PREPARING);
    if (!isStaleReadyToPick) {
      row.providerStatus = snapshot.status;
      row.providerUpdatedAt = updatedAt;
    }
    if (
      row.state === SHIPMENT_STATE.CREATING ||
      row.state === SHIPMENT_STATE.UNKNOWN
    )
      row.state = SHIPMENT_STATE.BOOKED;
    if (snapshot.codCollected && snapshot.collectedAt)
      row.codCollectedAt ??= new Date(snapshot.collectedAt);
    if (snapshot.codTransferred && snapshot.transferredAt)
      row.carrierTransferredAt ??= new Date(snapshot.transferredAt);
    const pickupObserved =
      snapshot.status === SHIPMENT_STATUS.DELIVERED ||
      inTransit.has(snapshot.status) ||
      returning.has(snapshot.status);
    if (pickupObserved) this.observePickup(row, order, now);
  }

  private hasCarrierDataMismatch(
    row: Shipment,
    snapshot: CarrierShipmentSnapshot,
    now: Date,
    updatedAt: Date,
  ) {
    return (
      snapshot.clientCode !== row.id ||
      (row.orderCode && row.orderCode !== snapshot.orderCode) ||
      snapshot.codAmount !== row.codAmount ||
      snapshot.paymentType !== 1 ||
      !Number.isFinite(updatedAt.getTime()) ||
      updatedAt.getTime() >
        now.getTime() + FULFILLMENT_POLICY.PROVIDER_CLOCK_TOLERANCE_MS
    );
  }

  private updateReconciliationSchedule(row: Shipment, order: Order, now: Date) {
    if (
      row.cancelRequestedAt &&
      now.getTime() - row.cancelRequestedAt.getTime() >=
        FULFILLMENT_POLICY.UNKNOWN_ESCALATION_MS &&
      row.state !== SHIPMENT_STATE.CANCELLED
    ) {
      row.reviewReason ??=
        SHIPMENT_REVIEW_REASON.CANCELLATION_UNRESOLVED_30_MINUTES;
    }
    const deliveredTerminal =
      (order.status === ORDER_STATUS.DELIVERED ||
        order.status === ORDER_STATUS.COMPLETED ||
        order.status === ORDER_STATUS.DISPUTE ||
        order.status === ORDER_STATUS.RETURNS) &&
      (order.paymentMethod !== ORDER_PAYMENT_METHOD.COD ||
        Boolean(row.codCollectedAt && row.carrierTransferredAt));
    if (
      row.payload?.simulated === true ||
      row.state === SHIPMENT_STATE.CANCELLED ||
      order.status === ORDER_STATUS.CANCELLED ||
      deliveredTerminal
    ) {
      row.nextQueryAt = null;
    }
  }

  private getRecoveryAction(
    row: Shipment,
    order: Order,
    snapshot: CarrierShipmentSnapshot,
  ) {
    if (
      row.returnRequestedAt &&
      !row.codCollectedAt &&
      !row.carrierTransferredAt &&
      snapshot.status !== SHIPMENT_STATUS.DELIVERED
    )
      return SHIPMENT_RECOVERY_ACTION.RETURN;
    const cancellationRequired =
      row.state === SHIPMENT_STATE.CANCEL_PENDING &&
      !row.pickedObservedAt &&
      order.cancelState === ORDER_CANCEL_STATE.APPROVED;
    return cancellationRequired ? SHIPMENT_RECOVERY_ACTION.CANCEL : false;
  }

  private async markDelivered(
    manager: EntityManager,
    row: Shipment,
    order: Order,
    now: Date,
    evidence?: string,
  ) {
    order.status = ORDER_STATUS.DELIVERED;
    order.deliveryObservedAt ??= now;
    const deliveredAt = order.deliveryObservedAt;
    const disputeDeadlineAt = new Date(
      deliveredAt.getTime() + ORDER_POLICY.DISPUTE_WINDOW_MS,
    );
    row.deliveryEvidence =
      evidence ?? row.deliveryEvidence ?? 'GHN status: delivered';
    order.disputeDeadlineAt ??= disputeDeadlineAt;
    await this.event(manager, order.id, ORDER_EVENT_ACTION.DELIVERED, now);
    if (order.paymentMethod === ORDER_PAYMENT_METHOD.COD) {
      const itemIds = order.items.map((item) => item.productId);
      if (itemIds.length > 0) {
        await manager.update(
          Product,
          {
            id: In(itemIds),
            reservedOrderId: order.id,
            status: ProductStatus.HELD,
          },
          {
            status: ProductStatus.SOLD,
            reservedOrderId: null,
            soldOrderId: order.id,
            soldAt: now,
          },
        );
      }
      if (row.codCollectedAt && row.carrierTransferredAt) {
        await resolveOrderHeldCredit(manager, order, row);
      }
    }
  }

  private async applyCarrierCancellation(
    manager: EntityManager,
    row: Shipment,
    order: Order,
    now: Date,
  ) {
    const cancellationVerified =
      row.cancelRequestedAt &&
      !row.pickedObservedAt &&
      !row.codCollectedAt &&
      !row.carrierTransferredAt &&
      order.status === ORDER_STATUS.PREPARING &&
      order.cancelState === ORDER_CANCEL_STATE.APPROVED;
    if (cancellationVerified) {
      await this.orderService.cancelBeforePickup(manager, order, now);
      row.state = SHIPMENT_STATE.CANCELLED;
      row.nextQueryAt = null;
    } else {
      row.reviewReason ??=
        SHIPMENT_REVIEW_REASON.UNEXPECTED_CARRIER_CANCELLATION;
    }
  }

  private observePickup(row: Shipment, order: Order, now: Date) {
    row.pickedObservedAt ??= now;
    if (
      row.cancelRequestedAt &&
      order.cancelState === ORDER_CANCEL_STATE.APPROVED
    ) {
      row.returnRequestedAt ??= now;
      row.reviewReason = SHIPMENT_REVIEW_REASON.PICKED_DURING_CANCELLATION;
    }
    if (order.cancelState && order.cancelState !== ORDER_CANCEL_STATE.CLOSED)
      row.reviewReason = SHIPMENT_REVIEW_REASON.PICKED_DURING_CANCELLATION;
    if (
      order.paymentMethod === ORDER_PAYMENT_METHOD.COD &&
      order.handoverBy &&
      row.pickedObservedAt > order.handoverBy &&
      !order.deliveryObservedAt
    )
      order.handoverReviewRequired = true;
  }

  private async event(
    manager: EntityManager,
    orderId: string,
    action: OrderEvent['action'],
    now: Date,
  ) {
    if (!(await manager.existsBy(OrderEvent, { orderId, action }))) {
      await recordOrderEvent(manager, this.outboxService, {
        orderId,
        action,
        actorId: null,
        now,
      });
    }
  }

  async run() {
    const now = new Date();
    const cutoff = new Date(
      now.getTime() - FULFILLMENT_POLICY.UNKNOWN_ESCALATION_MS,
    );
    await this.db
      .getRepository(Shipment)
      .createQueryBuilder()
      .update()
      .set({
        reviewReason: SHIPMENT_REVIEW_REASON.CANCELLATION_UNRESOLVED_30_MINUTES,
      })
      .where(
        'state = :state AND "cancelRequestedAt" <= :cutoff AND "reviewReason" IS NULL',
        { state: SHIPMENT_STATE.CANCEL_PENDING, cutoff },
      )
      .execute();
    await this.db
      .getRepository(Shipment)
      .createQueryBuilder()
      .update()
      .set({
        reviewReason: SHIPMENT_REVIEW_REASON.BOOKING_UNRESOLVED_30_MINUTES,
      })
      .where(
        'state IN (:...states) AND "createdAt" <= :cutoff AND "reviewReason" IS NULL',
        { states: [SHIPMENT_STATE.CREATING, SHIPMENT_STATE.UNKNOWN], cutoff },
      )
      .execute();
    await this.db
      .getRepository(Order)
      .createQueryBuilder()
      .update()
      .set({ handoverReviewRequired: true })
      .where(
        '"paymentMethod" = :method AND status = :status AND "handoverBy" <= :now AND "handoverReviewRequired" = false',
        {
          method: ORDER_PAYMENT_METHOD.COD,
          status: ORDER_STATUS.PREPARING,
          now,
        },
      )
      .execute();
    const rows = await this.db
      .getRepository(Shipment)
      .createQueryBuilder('shipment')
      .where('shipment.nextQueryAt <= :now AND shipment.state <> :cancelled', {
        now,
        cancelled: SHIPMENT_STATE.CANCELLED,
      })
      .orderBy('shipment.nextQueryAt', 'ASC')
      .take(10)
      .getMany();
    for (const row of rows) {
      try {
        await this.reconcile(row.id);
      } catch {
        this.logger.warn({
          shipmentId: row.id,
          message: 'Shipment requires reconciliation',
        });
      }
    }
  }

  async reconcileBuyer(buyerId: string, orderId: string) {
    await this.db
      .getRepository(Order)
      .findOneByOrFail({ id: orderId, buyerId });
    const row = await this.db
      .getRepository(Shipment)
      .findOneByOrFail({ orderId });
    await this.reconcile(row.id);
    return this.buyerView(buyerId, orderId);
  }
}
