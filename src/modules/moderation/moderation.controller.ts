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
import { productListSchema } from '@/modules/product/schemas';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import { ModerationService } from './moderation.service';
import {
  type ModerateProductInput,
  moderateProductSchema,
  productModerationSchema,
  productReviewDetailSchema,
  type SuspendProductInput,
  suspendProductSchema,
} from './schemas/moderation.schema';

@ApiTags('Moderation')
@Controller('moderations')
export class ModerationController {
  constructor(private readonly moderationService: ModerationService) {}

  @Get('shop/:productId')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_VIEW)
  @Serialize(productModerationSchema)
  findOneForShop(
    @Param('productId', { schema: uuidSchema }) id: string,
    @CurrentShopId() shopId: string,
  ) {
    return this.moderationService.findOneForShop(id, shopId);
  }

  @Get()
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(productListSchema)
  @ApiPaginationQuery(PRODUCT_PAGINATION_CONFIG)
  findAll(@Paginate() query: PaginateQuery) {
    return this.moderationService.findAll(query);
  }

  @Get(':productId')
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(productReviewDetailSchema)
  findOne(@Param('productId', { schema: uuidSchema }) id: string) {
    return this.moderationService.findOne(id);
  }

  @Post(':productId/submit')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  submit(
    @Param('productId', { schema: uuidSchema }) id: string,
    @CurrentShopId() shopId?: string,
  ): Promise<void> {
    return this.moderationService.submit(id, shopId);
  }

  @Post(':productId/cancel-submission')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  cancelSubmission(
    @Param('productId', { schema: uuidSchema }) id: string,
    @CurrentShopId() shopId?: string,
  ): Promise<void> {
    return this.moderationService.cancelSubmission(id, shopId);
  }

  @Post(':productId/decision')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  moderate(
    @CurrentUser() user: User,
    @Param('productId', { schema: uuidSchema }) id: string,
    @Body({ schema: moderateProductSchema }) input: ModerateProductInput,
  ): Promise<void> {
    return this.moderationService.moderate(id, user.id, input);
  }

  @Post(':productId/suspend')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  suspend(
    @Param('productId', { schema: uuidSchema }) id: string,
    @Body({ schema: suspendProductSchema }) input: SuspendProductInput,
  ): Promise<void> {
    return this.moderationService.suspend(id, input);
  }
}
