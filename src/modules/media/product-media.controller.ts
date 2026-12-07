import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentShopId, CurrentUser, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { RequirePermission } from '@/modules/authorization/decorators/permission.decorator';
import { PublicAccess } from '@/modules/authorization/decorators/public-access.decorator';
import { User } from '@/modules/user/entities';

import { ProductMediaService } from './product-media.service';
import {
  type ConfirmMediaUploadInput,
  confirmMediaUploadSchema,
  mediaListSchema,
  mediaSchema,
  type ProductMediaView,
  type ReorderMediaInput,
  reorderMediaSchema,
  type UpdateMediaAngleInput,
  updateMediaAngleSchema,
} from './schemas';

@ApiTags('Product media')
@Controller('products/:productId/media')
export class ProductMediaController {
  constructor(private readonly mediaService: ProductMediaService) {}

  @PublicAccess()
  @Get()
  @Serialize(mediaListSchema)
  findAll(
    @Param('productId', { schema: uuidSchema }) productId: string,
  ): Promise<ProductMediaView[]> {
    return this.mediaService.findAll(productId);
  }

  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_VIEW)
  @Get('manage')
  @ApiBearerAuth()
  @Serialize(mediaListSchema)
  findForManagement(
    @CurrentShopId() shopId: string,
    @Param('productId', { schema: uuidSchema }) productId: string,
  ) {
    return this.mediaService.findAll(productId, { shopId });
  }

  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Patch(':mediaId/angle')
  @ApiBearerAuth()
  @Serialize(mediaSchema)
  updateAngle(
    @CurrentShopId() shopId: string,
    @Param('productId', { schema: uuidSchema }) productId: string,
    @Param('mediaId', { schema: uuidSchema }) mediaId: string,
    @Body({ schema: updateMediaAngleSchema })
    input: UpdateMediaAngleInput,
  ) {
    return this.mediaService.updateAngle(productId, mediaId, input, shopId);
  }

  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Post()
  @ApiBearerAuth()
  @Serialize(mediaSchema, { status: HttpStatus.CREATED })
  confirmUpload(
    @CurrentShopId() shopId: string,
    @CurrentUser() currentUser: User,
    @Param('productId', { schema: uuidSchema }) productId: string,
    @Body({ schema: confirmMediaUploadSchema }) input: ConfirmMediaUploadInput,
  ): Promise<ProductMediaView> {
    return this.mediaService.confirmUpload(
      productId,
      currentUser.id,
      input,
      shopId,
    );
  }

  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Patch('order')
  @ApiBearerAuth()
  @Serialize(mediaListSchema)
  reorder(
    @CurrentShopId() shopId: string,
    @Param('productId', { schema: uuidSchema }) productId: string,
    @Body({ schema: reorderMediaSchema }) input: ReorderMediaInput,
  ): Promise<ProductMediaView[]> {
    return this.mediaService.reorder(productId, input, shopId);
  }

  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Patch(':mediaId/cover')
  @ApiBearerAuth()
  @Serialize(mediaSchema)
  setCover(
    @CurrentShopId() shopId: string,
    @Param('productId', { schema: uuidSchema }) productId: string,
    @Param('mediaId', { schema: uuidSchema }) mediaId: string,
  ): Promise<ProductMediaView> {
    return this.mediaService.setCover(productId, mediaId, shopId);
  }

  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Delete(':mediaId')
  @ApiBearerAuth()
  @Serialize(mediaListSchema)
  delete(
    @CurrentShopId() shopId: string,
    @Param('productId', { schema: uuidSchema }) productId: string,
    @Param('mediaId', { schema: uuidSchema }) mediaId: string,
  ): Promise<ProductMediaView[]> {
    return this.mediaService.delete(productId, mediaId, shopId);
  }
}
