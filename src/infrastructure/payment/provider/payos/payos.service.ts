import { Injectable, Optional } from '@nestjs/common';

import { PayOS, type Webhook, type WebhookData } from '@payos/node';

import { ConfigService } from '@/modules/config';
import type { TPayosConfig } from '@/modules/config/schemas';

import {
  type IPaymentGatewayProvider,
  type PaymentLinkCreateInput,
  type PaymentLinkCreateResult,
  type PaymentLinkResult,
  type PaymentTransaction,
  type PaymentWebhookResult,
  PayosTransportError,
} from '../../payment-gateway.interface';

type PayosSdkLike = Pick<PayOS, 'paymentRequests' | 'webhooks'>;

@Injectable()
export class PayosService implements IPaymentGatewayProvider {
  private readonly settings: TPayosConfig;
  private readonly sdk: PayosSdkLike;

  constructor(configService: ConfigService, @Optional() sdk?: PayosSdkLike) {
    const settings = configService.payment.payos;
    this.settings = settings;
    this.sdk =
      sdk ??
      new PayOS({
        clientId: settings.clientId,
        apiKey: settings.apiKey,
        checksumKey: settings.checksumKey,
        timeout: settings.timeoutMs,
      });
  }

  async createPaymentLink(
    input: PaymentLinkCreateInput,
  ): Promise<PaymentLinkCreateResult> {
    this.assertOrderCode(input.orderCode);
    this.assertAmount(input.amount);
    const description = input.description.trim().slice(0, 25);
    if (!description) throw new Error('PayOS description is required');

    try {
      const response = await this.sdk.paymentRequests.create({
        orderCode: input.orderCode,
        amount: input.amount,
        description,
        returnUrl: this.settings.returnUrl,
        cancelUrl: this.settings.cancelUrl,
        ...(input.expiredAt !== undefined
          ? { expiredAt: input.expiredAt }
          : {}),
      });
      const checkoutUrl = new URL(response.checkoutUrl);
      if (
        checkoutUrl.protocol !== 'https:' &&
        checkoutUrl.protocol !== 'http:'
      ) {
        throw new PayosTransportError();
      }
      return {
        orderCode: response.orderCode,
        paymentLinkId: response.paymentLinkId,
        status: response.status,
        checkoutUrl: response.checkoutUrl,
        qrCode: response.qrCode,
      };
    } catch {
      // Do not leak provider response bodies or credentials in exceptions/logs.
      throw new PayosTransportError();
    }
  }

  async getPaymentLink(orderCode: number): Promise<PaymentLinkResult> {
    this.assertOrderCode(orderCode);
    try {
      const info = await this.sdk.paymentRequests.get(orderCode);
      this.assertPaymentLinkInfo(info, orderCode);
      const { transactions, providerTransId } = this.extractTransactions(info);
      return {
        orderCode: info.orderCode,
        status: info.status,
        amount: info.amount,
        amountPaid: info.amountPaid,
        providerTransId,
        ...(transactions.length > 0 ? { transactions } : {}),
      };
    } catch {
      throw new PayosTransportError();
    }
  }

  private assertPaymentLinkInfo(
    info: { orderCode: number; amount: number; amountPaid: number },
    expectedOrderCode: number,
  ) {
    const valid =
      info.orderCode === expectedOrderCode &&
      Number.isSafeInteger(info.amount) &&
      info.amount >= 0 &&
      Number.isSafeInteger(info.amountPaid) &&
      info.amountPaid >= 0;
    if (!valid) throw new PayosTransportError();
  }

  private extractTransactions(info: {
    id?: string | null;
    transactions?: Array<{ reference?: unknown; amount?: unknown }> | null;
  }) {
    const transactions: PaymentTransaction[] = [];
    const refs: string[] = [];
    for (const tx of info.transactions ?? []) {
      const ref = typeof tx.reference === 'string' ? tx.reference.trim() : '';
      if (!ref) continue;
      refs.push(ref);
      if (
        typeof tx.amount === 'number' &&
        Number.isSafeInteger(tx.amount) &&
        tx.amount > 0
      ) {
        transactions.push({ providerTransId: ref, amount: tx.amount });
      }
    }
    const providerTransId =
      refs.length > 1
        ? `plink:${refs.join('+')}`.slice(0, 64)
        : refs[0] || (info.id ? String(info.id) : null);
    return { transactions, providerTransId };
  }

  async verifyWebhook(body: unknown): Promise<PaymentWebhookResult> {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new Error('Invalid PayOS webhook');
    }
    let verified: WebhookData;
    try {
      verified = await this.sdk.webhooks.verify(body as Webhook);
    } catch {
      throw new Error('Invalid PayOS webhook');
    }
    if (
      !Number.isSafeInteger(verified.orderCode) ||
      verified.orderCode <= 0 ||
      !Number.isSafeInteger(verified.amount) ||
      verified.amount < 0 ||
      typeof verified.reference !== 'string'
    ) {
      throw new Error('Invalid PayOS webhook');
    }
    return {
      orderCode: verified.orderCode,
      amount: verified.amount,
      code: verified.code,
      desc: verified.desc,
      reference: verified.reference.trim(),
      paymentLinkId: verified.paymentLinkId ?? '',
      description: verified.description ?? '',
      isTestPing: verified.orderCode === 123,
    };
  }

  private assertOrderCode(orderCode: number) {
    if (!Number.isSafeInteger(orderCode) || orderCode <= 0) {
      throw new Error('PayOS orderCode must be a positive safe integer');
    }
  }

  private assertAmount(amount: number) {
    if (!Number.isSafeInteger(amount) || amount < 2000 || amount > 500000000) {
      throw new Error('PayOS amount must be 2000–500000000 VND');
    }
  }
}
