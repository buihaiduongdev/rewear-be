import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentUser, Roles, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { OrderService } from '@/modules/order/order.service';
import {
  orderListSchema,
  orderSchema,
} from '@/modules/order/schemas/order.schema';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import { CodReceiptService } from './cod-receipt.service';
import { CodService } from './cod.service';
import {
  codReceiptEvidenceDownloadSchema,
  codReceiptHistorySchema,
  type CodReceiptListInput,
  codReceiptListInputSchema,
  codReceiptQueueSchema,
  codReceiptSummarySchema,
  type RecordCodReceiptInput,
  recordCodReceiptSchema,
} from './schemas/cod-receipt.schema';
import {
  type CancelCodInput,
  cancelCodSchema,
  type PlaceCodInput,
  placeCodSchema,
  type ResolveCodReturnInput,
  resolveCodReturnSchema,
} from './schemas/cod.schema';

@ApiTags('COD')
@ApiBearerAuth()
@Controller()
export class CodController {
  constructor(
    private readonly codService: CodService,
    private readonly orderService: OrderService,
    private readonly codReceipts: CodReceiptService,
  ) {}

  @AuthenticatedAccess()
  @Post('checkouts/:id/orders/cod')
  @HttpCode(200)
  @Serialize(orderListSchema)
  place(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: placeCodSchema }) input: PlaceCodInput,
  ) {
    return this.codService.place(user.id, id, input);
  }

  @AuthenticatedAccess()
  @Get('admin/orders/cod/receipts')
  @Roles(UserRole.ADMIN)
  @Serialize(codReceiptQueueSchema)
  listReceipts(
    @Query({ schema: codReceiptListInputSchema }) input: CodReceiptListInput,
  ) {
    return this.codReceipts.list(input.offset);
  }

  @AuthenticatedAccess()
  @Get('admin/orders/cod/receipts/history')
  @Roles(UserRole.ADMIN)
  @Serialize(codReceiptHistorySchema)
  listReceiptHistory(
    @Query({ schema: codReceiptListInputSchema }) input: CodReceiptListInput,
  ) {
    return this.codReceipts.listHistory(input.offset);
  }

  @AuthenticatedAccess()
  @Get('admin/orders/cod/receipts/:id/evidence')
  @Roles(UserRole.ADMIN)
  @Serialize(codReceiptEvidenceDownloadSchema)
  downloadReceiptEvidence(@Param('id', { schema: uuidSchema }) id: string) {
    return this.codReceipts.downloadEvidence(id);
  }

  @AuthenticatedAccess()
  @Post('admin/orders/:id/cod/receipts')
  @HttpCode(200)
  @Roles(UserRole.ADMIN)
  @Serialize(codReceiptSummarySchema)
  recordReceipt(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: recordCodReceiptSchema }) input: RecordCodReceiptInput,
  ) {
    return this.codReceipts.record(user.id, id, input);
  }

  @AuthenticatedAccess()
  @Post('orders/:id/cod/cancel')
  @HttpCode(200)
  @Serialize(orderSchema)
  cancel(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: cancelCodSchema }) input: CancelCodInput,
  ) {
    return this.orderService.cancelCodPending(user.id, id, input.reason);
  }

  @AuthenticatedAccess()
  @Post('admin/orders/:id/cod/return-resolution')
  @HttpCode(200)
  @Roles(UserRole.ADMIN)
  @Serialize(orderSchema)
  resolveReturned(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: resolveCodReturnSchema }) input: ResolveCodReturnInput,
  ) {
    return this.codService.resolveReturnedOrder(user.id, id, input);
  }
}
