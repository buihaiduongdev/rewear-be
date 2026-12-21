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
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import { DisputeAdjudicationService } from './dispute-adjudication.service';
import { DisputeRefundService } from './dispute-refund.service';
import { DisputeReturnService } from './dispute-return.service';
import { DisputeService } from './dispute.service';
import {
  type DisputeAppealInput,
  disputeAppealInputSchema,
  disputeAppealViewSchema,
  disputeCaseDetailSchema,
  disputeCaseListSchema,
  type DisputeDecisionInput,
  disputeDecisionInputSchema,
  disputeDecisionViewSchema,
  disputeDownloadSchema,
  disputeExtensionSchema,
  disputeIssueViewSchema,
  disputeListSchema,
  disputeMessageViewSchema,
  type DisputeReplyInput,
  disputeReplySchema,
  type DisputeSelfResolveInput,
  disputeSelfResolveSchema,
  type OpenDisputeIssueInput,
  openDisputeIssueSchema,
  type ReturnCarrierStatusInput,
  returnCarrierStatusSchema,
  type ReturnLabelInput,
  returnLabelInputSchema,
  returnViewSchema,
} from './schemas/dispute.schema';
import {
  refundCreditViewSchema,
  refundDetailViewSchema,
} from './schemas/refund-execution.schema';

@ApiTags('Disputes')
@ApiBearerAuth()
@AuthenticatedAccess()
@Controller()
export class DisputeController {
  constructor(
    private readonly disputeService: DisputeService,
    private readonly disputeAdjudicationService: DisputeAdjudicationService,
    private readonly disputeRefundService: DisputeRefundService,
    private readonly disputeReturnService: DisputeReturnService,
  ) {}

  @Get('orders/:id/dispute-evidence/:mediaId/download')
  @Serialize(disputeDownloadSchema)
  download(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Param('mediaId', { schema: uuidSchema }) mediaId: string,
  ) {
    return this.disputeService.downloadEvidence(user.id, id, mediaId);
  }

  @Get('admin/orders/:id/dispute-evidence/:mediaId/download')
  @Roles(UserRole.ADMIN)
  @Serialize(disputeDownloadSchema)
  adminDownload(
    @Param('id', { schema: uuidSchema }) id: string,
    @Param('mediaId', { schema: uuidSchema }) mediaId: string,
  ) {
    return this.disputeService.adminDownloadEvidence(id, mediaId);
  }

  @Post('orders/:id/dispute/issues')
  @HttpCode(200)
  @Serialize(disputeIssueViewSchema)
  open(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: openDisputeIssueSchema }) input: OpenDisputeIssueInput,
  ) {
    return this.disputeService.openIssue(user.id, id, input);
  }

  @Post('dispute-issues/:id/replies')
  @HttpCode(200)
  @Serialize(disputeMessageViewSchema)
  reply(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: disputeReplySchema }) input: DisputeReplyInput,
  ) {
    return this.disputeService.reply(user.id, id, input);
  }

  @Post('dispute-issues/:id/withdraw')
  @HttpCode(200)
  @Serialize(disputeIssueViewSchema)
  withdraw(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: disputeSelfResolveSchema }) input: DisputeSelfResolveInput,
  ) {
    return this.disputeAdjudicationService.withdraw(user.id, id, input);
  }

  @Post('dispute-issues/:id/seller-accept')
  @HttpCode(200)
  @Serialize(disputeDecisionViewSchema)
  sellerAccept(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: disputeSelfResolveSchema }) input: DisputeSelfResolveInput,
  ) {
    return this.disputeAdjudicationService.sellerAccept(user.id, id, input);
  }

  @Get('orders/:id/dispute')
  @Serialize(disputeCaseDetailSchema)
  detail(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Query({ schema: disputeListSchema }) input: { offset: number },
  ) {
    return this.disputeService.byOrder(user.id, id, input.offset);
  }

  @Get('disputes/mine')
  @Serialize(disputeCaseListSchema)
  mine(
    @CurrentUser() user: User,
    @Query({ schema: disputeListSchema }) input: { offset: number },
  ) {
    return this.disputeService.buyerList(user.id, input.offset);
  }

  @Get('disputes/:id')
  @Serialize(disputeCaseDetailSchema)
  caseDetail(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Query({ schema: disputeListSchema }) input: { offset: number },
  ) {
    return this.disputeService.byCase(user.id, id, input.offset);
  }

  @Get('shops/:shopId/disputes')
  @Serialize(disputeCaseListSchema)
  shop(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Query({ schema: disputeListSchema }) input: { offset: number },
  ) {
    return this.disputeService.shopList(user.id, shopId, input.offset);
  }

  @Get('admin/disputes')
  @Roles(UserRole.ADMIN)
  @Serialize(disputeCaseListSchema)
  adminList(@Query({ schema: disputeListSchema }) input: { offset: number }) {
    return this.disputeService.adminList(input.offset);
  }

  @Get('admin/disputes/:id')
  @Roles(UserRole.ADMIN)
  @Serialize(disputeCaseDetailSchema)
  adminDetail(
    @Param('id', { schema: uuidSchema }) id: string,
    @Query({ schema: disputeListSchema }) input: { offset: number },
  ) {
    return this.disputeService.adminDetail(id, input.offset);
  }

  @Post('admin/dispute-issues/:id/extend')
  @Roles(UserRole.ADMIN)
  @HttpCode(200)
  @Serialize(disputeIssueViewSchema)
  extend(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: disputeExtensionSchema }) input: { reason: string },
  ) {
    return this.disputeAdjudicationService.extend(user.id, id, input);
  }

  @Post('admin/dispute-issues/:id/decision')
  @Roles(UserRole.ADMIN)
  @HttpCode(200)
  @Serialize(disputeDecisionViewSchema)
  decide(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: disputeDecisionInputSchema }) input: DisputeDecisionInput,
  ) {
    return this.disputeAdjudicationService.decide(user.id, id, input);
  }

  @Post('dispute-decisions/:id/appeals')
  @HttpCode(200)
  @Serialize(disputeAppealViewSchema)
  submitAppeal(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: disputeAppealInputSchema }) input: DisputeAppealInput,
  ) {
    return this.disputeAdjudicationService.submitAppeal(user.id, id, input);
  }

  @Post('admin/dispute-decisions/:id/appeal-decision')
  @Roles(UserRole.ADMIN)
  @HttpCode(200)
  @Serialize(disputeDecisionViewSchema)
  concludeAppeal(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: disputeDecisionInputSchema }) input: DisputeDecisionInput,
  ) {
    return this.disputeAdjudicationService.concludeAppeal(user.id, id, input);
  }

  @Get('dispute-decisions/:id/refund')
  @Serialize(refundDetailViewSchema)
  refundView(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.disputeRefundService.view(
      user.id,
      id,
      user.role === UserRole.ADMIN,
    );
  }

  @Post('admin/dispute-decisions/:id/refund')
  @Roles(UserRole.ADMIN)
  @HttpCode(200)
  @Serialize(refundCreditViewSchema.nullable())
  executeRefund(@Param('id', { schema: uuidSchema }) id: string) {
    return this.disputeRefundService.execute(id);
  }

  @Get('dispute-returns/:id')
  @Serialize(returnViewSchema)
  readReturn(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.disputeReturnService.read(
      user.id,
      id,
      user.role === UserRole.ADMIN,
    );
  }

  @Post('admin/dispute-returns/:id/label')
  @Roles(UserRole.ADMIN)
  @HttpCode(200)
  @Serialize(returnViewSchema)
  createReturnLabel(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: returnLabelInputSchema }) input: ReturnLabelInput,
  ) {
    return this.disputeReturnService.createLabel(user.id, id, input);
  }

  @Post('dispute-returns/:id/handover')
  @HttpCode(200)
  @Serialize(returnViewSchema)
  handoverReturn(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.disputeReturnService.recordHandover(
      user.id,
      id,
      user.role === UserRole.ADMIN,
    );
  }

  @Post('admin/dispute-returns/:id/status')
  @Roles(UserRole.ADMIN)
  @HttpCode(200)
  @Serialize(returnViewSchema)
  updateReturnStatus(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: returnCarrierStatusSchema })
    input: ReturnCarrierStatusInput,
  ) {
    return this.disputeReturnService.updateCarrierStatus(user.id, id, input);
  }

  @Post('dispute-returns/:id/confirm-receipt')
  @HttpCode(200)
  @Serialize(returnViewSchema)
  confirmReturnReceipt(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.disputeReturnService.confirmReceipt(user.id, id);
  }
}
