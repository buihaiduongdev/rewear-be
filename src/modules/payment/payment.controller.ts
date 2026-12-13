import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser, Roles, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { PublicAccess } from '@/modules/authorization/decorators/public-access.decorator';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import { PaymentService } from './payment.service';
import {
  type CreatePaymentInput,
  createPaymentSchema,
  paymentRefundHistorySchema,
  type PaymentRefundQuery,
  paymentRefundQuerySchema,
  paymentViewSchema,
  type PayosWebhookBody,
  payosWebhookSchema,
} from './schemas/payment.schema';

@ApiTags('Payments')
@Controller()
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @Get('admin/payments/refunds')
  @Serialize(paymentRefundHistorySchema)
  listRefunds(
    @Query({ schema: paymentRefundQuerySchema }) query: PaymentRefundQuery,
  ) {
    return this.paymentService.listRefunds(query.state);
  }

  @AuthenticatedAccess()
  @Post('checkouts/:id/payments/payos')
  @HttpCode(200)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create PayOS payment link for a held checkout' })
  @Serialize(paymentViewSchema)
  create(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: createPaymentSchema }) input: CreatePaymentInput,
  ) {
    return this.paymentService.create(user.id, id, input);
  }

  @AuthenticatedAccess()
  @Get('payments/:id')
  @ApiBearerAuth()
  @Serialize(paymentViewSchema)
  find(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.paymentService.findMine(user.id, id);
  }

  @AuthenticatedAccess()
  @Post('payments/:id/reconcile')
  @HttpCode(200)
  @ApiBearerAuth()
  @Serialize(paymentViewSchema)
  reconcile(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.paymentService.reconcile(user.id, id);
  }

  @PublicAccess()
  @Post('payments/payos/webhook')
  @HttpCode(200)
  @ApiOperation({ summary: 'Receive verified PayOS payment webhook' })
  async webhook(@Body({ schema: payosWebhookSchema }) input: PayosWebhookBody) {
    await this.paymentService.webhook(input);
    return { success: true };
  }
}
