import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { CurrentUser, Roles, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { RequirePermission } from '@/modules/authorization/decorators/permission.decorator';
import {
  type FinanceListInput,
  financeListSchema,
} from '@/modules/cod/schemas/cod-reconciliation.schema';
import { acceptOrderSchema } from '@/modules/order/schemas/order.schema';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import {
  type BankAccountInput,
  bankAccountInputSchema,
  bankAccountViewSchema,
  payoutAdminItemViewSchema,
  payoutAdminViewSchema,
  type PayoutFailureInput,
  payoutFailureSchema,
  payoutOwnerViewSchema,
  payoutReasonSchema,
  payoutReceiptDownloadViewSchema,
  type PayoutReceiptUploadTicketInput,
  payoutReceiptUploadTicketSchema,
  payoutReceiptUploadTicketViewSchema,
  type PayoutRequestInput,
  payoutRequestSchema,
  type PayoutSuccessInput,
  payoutSuccessSchema,
  payoutViewSchema,
} from './schemas/payout.schema';
import { shopFinanceViewSchema } from './schemas/shop-finance.schema';
import { ShopFinanceService } from './shop-finance.service';
import { ShopPayoutService } from './shop-payout.service';

@ApiTags('Shop finance')
@ApiBearerAuth()
@Controller()
export class ShopFinanceController {
  constructor(
    private readonly shopFinanceService: ShopFinanceService,
    private readonly shopPayoutService: ShopPayoutService,
  ) {}

  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Get('shops/:shopId/finance')
  @Serialize(shopFinanceViewSchema)
  viewFinance(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Query({ schema: financeListSchema }) input: FinanceListInput,
  ) {
    return this.shopFinanceService.view(shopId, input);
  }

  @Serialize(payoutOwnerViewSchema)
  @Get('shops/:shopId/finance/payouts')
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  viewPayouts(@Param('shopId', { schema: uuidSchema }) shopId: string) {
    return this.shopPayoutService.ownerView(shopId);
  }

  @Serialize(payoutReceiptDownloadViewSchema)
  @Get('shops/:shopId/finance/payouts/:id/receipt')
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  ownerPayoutReceipt(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.shopPayoutService.getReceiptDownload(id, shopId);
  }

  @Serialize(bankAccountViewSchema)
  @Post('shops/:shopId/finance/bank-accounts')
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  addBank(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Body({ schema: bankAccountInputSchema }) input: BankAccountInput,
  ) {
    return this.shopPayoutService.saveBank(user.id, shopId, input);
  }

  @Serialize(bankAccountViewSchema)
  @Patch('shops/:shopId/finance/bank-accounts/:id')
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  editBank(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: bankAccountInputSchema }) input: BankAccountInput,
  ) {
    return this.shopPayoutService.saveBank(user.id, shopId, input, id);
  }

  @Delete('shops/:shopId/finance/bank-accounts/:id')
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  deleteBank(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.shopPayoutService.deleteBank(shopId, id);
  }

  @Serialize(payoutViewSchema)
  @Post('shops/:shopId/finance/payouts')
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  requestPayout(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Body({ schema: payoutRequestSchema }) input: PayoutRequestInput,
  ) {
    return this.shopPayoutService.request(user.id, shopId, input);
  }

  @Serialize(payoutViewSchema)
  @Post('shops/:shopId/finance/payouts/:id/cancel')
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  cancelPayout(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.shopPayoutService.cancel(shopId, id);
  }

  @Serialize(payoutAdminViewSchema)
  @Roles(UserRole.ADMIN)
  @AuthenticatedAccess()
  @Get('admin/shop-payouts')
  adminViewPayouts() {
    return this.shopPayoutService.adminView();
  }

  @Serialize(payoutViewSchema)
  @Roles(UserRole.ADMIN)
  @AuthenticatedAccess()
  @Post('admin/shop-payouts/:id/start')
  startPayout(
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: acceptOrderSchema }) _input: Record<string, never>,
  ) {
    return this.shopPayoutService.start(id);
  }

  @Serialize(payoutViewSchema)
  @Roles(UserRole.ADMIN)
  @AuthenticatedAccess()
  @Post('admin/shop-payouts/:id/reject')
  rejectPayout(
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: payoutReasonSchema }) input: { reason: string },
  ) {
    return this.shopPayoutService.reject(id, input.reason);
  }

  @Serialize(payoutViewSchema)
  @Roles(UserRole.ADMIN)
  @AuthenticatedAccess()
  @Post('admin/shop-payouts/:id/failure')
  failPayout(
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: payoutFailureSchema }) input: PayoutFailureInput,
  ) {
    return this.shopPayoutService.fail(id, input);
  }

  @Serialize(payoutReceiptUploadTicketViewSchema, {
    status: HttpStatus.CREATED,
  })
  @Roles(UserRole.ADMIN)
  @AuthenticatedAccess()
  @Post('admin/shop-payouts/receipt-upload-ticket')
  @ApiOperation({
    summary: 'Create a private upload ticket for a payout UNC bank receipt',
  })
  createReceiptUploadTicket(
    @CurrentUser() user: User,
    @Body({ schema: payoutReceiptUploadTicketSchema })
    input: PayoutReceiptUploadTicketInput,
  ) {
    return this.shopPayoutService.createReceiptUploadTicket(user.id, input);
  }

  @Serialize(payoutReceiptDownloadViewSchema)
  @Roles(UserRole.ADMIN)
  @AuthenticatedAccess()
  @Get('admin/shop-payouts/:id/receipt')
  @ApiOperation({
    summary: 'Get a signed download URL for an attached payout UNC receipt',
  })
  getPayoutReceipt(@Param('id', { schema: uuidSchema }) id: string) {
    return this.shopPayoutService.getReceiptDownload(id);
  }

  @Serialize(payoutAdminItemViewSchema)
  @Roles(UserRole.ADMIN)
  @AuthenticatedAccess()
  @Post('admin/shop-payouts/:id/success')
  @ApiOperation({
    summary:
      'Mark a seller payout as succeeded with bank reference and optional UNC receipt image',
  })
  succeedPayout(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: payoutSuccessSchema }) input: PayoutSuccessInput,
  ) {
    return this.shopPayoutService.succeed(user.id, id, input);
  }
}
