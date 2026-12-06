import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import {
  ApiPaginationQuery,
  Paginate,
  type PaginateQuery,
} from 'nestjs-paginate';

import {
  CurrentShopId,
  CurrentUser,
  Roles,
  Serialize,
} from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { RequirePermission } from '@/modules/authorization/decorators/permission.decorator';
import { PRODUCT_PAGINATION_CONFIG } from '@/modules/product/pagination.config';
import { productListSchema, productSchema } from '@/modules/product/schemas';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import {
  type ModerateProductInput,
  moderateProductSchema,
  productModerationSchema,
  type SuspendProductInput,
  suspendProductSchema,
} from './product-moderation.schema';
import { ProductModerationService } from './product-moderation.service';

@ApiTags('Product Moderation')
@Controller('product-moderations')
export class ProductModerationController {
  constructor(
    private readonly productModerationService: ProductModerationService,
  ) {}

  @Get('shop/:productId')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_VIEW)
  @Serialize(productModerationSchema)
  moderationForOwner(
    @Param('productId', { schema: uuidSchema }) id: string,
    @CurrentShopId() shopId?: string,
  ) {
    return this.productModerationService.findModeration(id, shopId);
  }

  @Get()
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(productListSchema)
  @ApiPaginationQuery(PRODUCT_PAGINATION_CONFIG)
  reviewQueue(@Paginate() query: PaginateQuery) {
    return this.productModerationService.findReviewQueue(query);
  }

  @Get(':productId')
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(productSchema)
  reviewDetail(@Param('productId', { schema: uuidSchema }) id: string) {
    return this.productModerationService.findForReview(id);
  }

  @Get(':productId/record')
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(productModerationSchema)
  moderationForAdmin(@Param('productId', { schema: uuidSchema }) id: string) {
    return this.productModerationService.findModeration(id);
  }

  @Post(':productId/submit')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Serialize(productSchema)
  submit(
    @Param('productId', { schema: uuidSchema }) id: string,
    @CurrentShopId() shopId?: string,
  ) {
    return this.productModerationService.submit(id, shopId);
  }

  @Post(':productId/cancel-submission')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Serialize(productSchema)
  cancelSubmission(
    @Param('productId', { schema: uuidSchema }) id: string,
    @CurrentShopId() shopId?: string,
  ) {
    return this.productModerationService.cancelSubmission(id, shopId);
  }

  @Post(':productId/decision')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(productSchema)
  moderate(
    @CurrentUser() user: User,
    @Param('productId', { schema: uuidSchema }) id: string,
    @Body({ schema: moderateProductSchema }) input: ModerateProductInput,
  ) {
    return this.productModerationService.moderate(id, user.id, input);
  }

  @Post(':productId/suspend')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(productSchema)
  suspend(
    @CurrentUser() user: User,
    @Param('productId', { schema: uuidSchema }) id: string,
    @Body({ schema: suspendProductSchema }) input: SuspendProductInput,
  ) {
    return this.productModerationService.suspend(id, user.id, input);
  }
}
