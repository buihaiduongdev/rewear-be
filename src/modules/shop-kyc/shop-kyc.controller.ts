import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { Paginate, type PaginateQuery } from 'nestjs-paginate';

import { CurrentUser, Roles, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { RequirePermission } from '@/modules/authorization/decorators/permission.decorator';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import {
  adminKycViewSchema,
  type KycDecisionInput,
  kycDecisionSchema,
  kycDocumentViewSchema,
  kycDownloadViewSchema,
  kycPageSchema,
  type KycSubmitInput,
  kycSubmitSchema,
  type KycUploadInput,
  kycUploadSchema,
  kycViewSchema,
} from './schemas/shop-kyc.schema';
import { ShopKycService } from './shop-kyc.service';

@ApiTags('Shop KYC')
@ApiBearerAuth()
@AuthenticatedAccess()
@Controller()
export class ShopKycController {
  constructor(private readonly shopKycService: ShopKycService) {}

  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Post('shops/:shopId/kyc')
  @HttpCode(200)
  @Serialize(kycViewSchema)
  create(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
  ) {
    return this.shopKycService.create(user.id, shopId);
  }

  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Post('shops/:shopId/kyc/:id/submissions')
  @HttpCode(200)
  @Serialize(kycViewSchema)
  submit(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: kycSubmitSchema }) input: KycSubmitInput,
  ) {
    return this.shopKycService.submit(shopId, id, input);
  }

  @Get('shop-kyc/mine')
  @Serialize(kycPageSchema)
  mine(@CurrentUser() user: User, @Paginate() input: PaginateQuery) {
    return this.shopKycService.list(user.id, input);
  }

  @Get('shop-kyc/admin')
  @Roles(UserRole.ADMIN)
  @Serialize(kycPageSchema)
  queue(@CurrentUser() user: User, @Paginate() input: PaginateQuery) {
    return this.shopKycService.list(user.id, input, true);
  }

  @Get('shop-kyc/admin/:id')
  @Roles(UserRole.ADMIN)
  @Serialize(adminKycViewSchema)
  adminDetail(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.shopKycService.detail(id, true);
  }

  @Post('shop-kyc/admin/:id/decisions')
  @HttpCode(200)
  @Roles(UserRole.ADMIN)
  @Serialize(adminKycViewSchema)
  decide(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: kycDecisionSchema })
    input: KycDecisionInput,
  ) {
    return this.shopKycService.decide(user.id, id, input);
  }

  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Get('shops/:shopId/kyc/:id')
  @Serialize(kycViewSchema)
  detail(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.shopKycService.detail(id, false, shopId);
  }

  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Post('shops/:shopId/kyc/:id/documents')
  @HttpCode(200)
  @Serialize(kycDocumentViewSchema)
  upload(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: kycUploadSchema }) input: KycUploadInput,
  ) {
    return this.shopKycService.attach(user.id, shopId, id, input);
  }

  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Get('shops/:shopId/kyc/documents/:id/download')
  @Serialize(kycDownloadViewSchema)
  download(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.shopKycService.download(id, shopId);
  }

  @Roles(UserRole.ADMIN)
  @Get('shop-kyc/admin/documents/:id/download')
  @Serialize(kycDownloadViewSchema)
  adminDownload(@Param('id', { schema: uuidSchema }) id: string) {
    return this.shopKycService.download(id, undefined, true);
  }
}
