import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import {
  ApiPaginationQuery,
  Paginate,
  type Paginated,
  type PaginateQuery,
} from 'nestjs-paginate';

import { CurrentShopId, CurrentUser, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { RequirePermission } from '@/modules/authorization/decorators/permission.decorator';
import { PublicAccess } from '@/modules/authorization/decorators/public-access.decorator';
import { User } from '@/modules/user/entities';

import { Product } from './entities';
import { GeminiService } from './gemini.service';
import { PRODUCT_PAGINATION_CONFIG } from './pagination.config';
import { ProductService } from './product.service';
import {
  productListSchema,
  productSchema,
  suggestDescriptionResponseSchema,
} from './schemas';
import {
  createProductSchema,
  suggestDescriptionSchema,
  updateProductSchema,
  updateProductStatusSchema,
} from './schemas/product.schema';
import type {
  CreateProductInput,
  SuggestDescriptionInput,
  UpdateProductInput,
  UpdateProductStatusInput,
} from './schemas/product.schema';
import type { SuggestDescriptionResponse } from './schemas/product.schema';

@ApiTags('Products')
@Controller('products')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly geminiService: GeminiService,
  ) {}

  @Get()
  @PublicAccess()
  @Serialize(productListSchema)
  @ApiPaginationQuery(PRODUCT_PAGINATION_CONFIG)
  findAll(@Paginate() query: PaginateQuery): Promise<Paginated<Product>> {
    return this.productService.findAll(query);
  }

  @Post('suggest-description')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_CREATE)
  @Serialize(suggestDescriptionResponseSchema)
  suggestDescription(
    @Body({ schema: suggestDescriptionSchema })
    input: SuggestDescriptionInput,
  ): Promise<SuggestDescriptionResponse> {
    return this.geminiService.suggestProductDescription(input);
  }

  @Get('me')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_VIEW)
  @Serialize(productListSchema)
  @ApiPaginationQuery(PRODUCT_PAGINATION_CONFIG)
  findMine(
    @CurrentShopId() shopId: string,
    @Paginate() query: PaginateQuery,
  ): Promise<Paginated<Product>> {
    return this.productService.findMine(shopId, query);
  }

  @Get('manage/:productId')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_VIEW)
  @Serialize(productSchema)
  findManaged(
    @Param('productId', { schema: uuidSchema }) id: string,
    @CurrentShopId() shopId?: string,
  ) {
    return this.productService.findManaged(id, shopId);
  }

  @Get(':productId')
  @PublicAccess()
  @Serialize(productSchema)
  findOne(
    @Param('productId', { schema: uuidSchema }) id: string,
  ): Promise<Product> {
    return this.productService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_CREATE)
  @Serialize(productSchema, { status: HttpStatus.CREATED })
  create(
    @CurrentUser() currentUser: User,
    @Body({ schema: createProductSchema }) input: CreateProductInput,
  ): Promise<Product> {
    return this.productService.create(currentUser.id, input);
  }

  @Patch(':productId/status')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Serialize(productSchema)
  updateStatus(
    @CurrentUser() currentUser: User,
    @Param('productId', { schema: uuidSchema }) id: string,
    @Body({ schema: updateProductStatusSchema })
    input: UpdateProductStatusInput,
    @CurrentShopId() shopId?: string,
  ): Promise<Product> {
    return this.productService.updateStatus(id, currentUser.id, input, shopId);
  }

  @Patch(':productId')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.PRODUCT_UPDATE)
  @Serialize(productSchema)
  update(
    @CurrentUser() currentUser: User,
    @Param('productId', { schema: uuidSchema }) id: string,
    @Body({ schema: updateProductSchema }) input: UpdateProductInput,
    @CurrentShopId() shopId: string,
  ): Promise<Product> {
    return this.productService.update(id, currentUser.id, input, shopId);
  }
}
