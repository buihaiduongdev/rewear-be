import { Inject, Injectable } from '@nestjs/common';

import {
  type IPaymentGatewayProvider,
  PAYMENT_GATEWAY_PROVIDER,
  type PaymentLinkCreateInput,
  type PaymentLinkCreateResult,
  type PaymentLinkResult,
  type PaymentWebhookResult,
} from './payment-gateway.interface';

@Injectable()
export class PaymentGatewayService {
  constructor(
    @Inject(PAYMENT_GATEWAY_PROVIDER)
    private readonly provider: IPaymentGatewayProvider,
  ) {}

  createPaymentLink(
    input: PaymentLinkCreateInput,
  ): Promise<PaymentLinkCreateResult> {
    return this.provider.createPaymentLink(input);
  }

  getPaymentLink(orderCode: number): Promise<PaymentLinkResult> {
    return this.provider.getPaymentLink(orderCode);
  }

  verifyWebhook(body: unknown): Promise<PaymentWebhookResult> {
    return this.provider.verifyWebhook(body);
  }
}
