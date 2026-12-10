import { randomInt } from 'node:crypto';

import type { PaymentLinkStatus } from '@payos/node';

export const PAYMENT_GATEWAY_PROVIDER = Symbol('PAYMENT_GATEWAY_PROVIDER');

export type PaymentGatewayStatus = PaymentLinkStatus;

export interface PaymentLinkCreateInput {
  orderCode: number;
  amount: number;
  description: string;
  expiredAt?: number;
}

export interface PaymentLinkCreateResult {
  orderCode: number;
  paymentLinkId: string;
  status: PaymentGatewayStatus;
  checkoutUrl: string;
  qrCode: string;
}

export interface PaymentTransaction {
  providerTransId: string;
  amount: number;
}

export interface PaymentLinkResult {
  orderCode: number;
  status: PaymentGatewayStatus;
  amount: number;
  amountPaid: number;
  providerTransId: string | null;
  transactions?: PaymentTransaction[];
}

export interface PaymentWebhookResult {
  orderCode: number;
  amount: number;
  code: string;
  desc: string;
  reference: string;
  paymentLinkId: string;
  description: string;
  isTestPing: boolean;
}

export interface IPaymentGatewayProvider {
  createPaymentLink(
    input: PaymentLinkCreateInput,
  ): Promise<PaymentLinkCreateResult>;
  getPaymentLink(orderCode: number): Promise<PaymentLinkResult>;
  verifyWebhook(body: unknown): Promise<PaymentWebhookResult>;
}

export class PayosTransportError extends Error {
  constructor() {
    super('PayOS result is unknown; reconcile before retrying');
  }
}

export function generatePayosOrderCode(): number {
  return Date.now() * 1000 + randomInt(1000);
}

export function isIncludedInAggregateTransId(
  aggregateId: string | null | undefined,
  providerTransId: string,
): boolean {
  if (!aggregateId || !providerTransId || !aggregateId.startsWith('plink:')) {
    return false;
  }
  return aggregateId
    .slice('plink:'.length)
    .split('+')
    .includes(providerTransId);
}
