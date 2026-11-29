import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentUser, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { User } from '@/modules/user/entities';

import {
  shopFollowInputSchema,
  shopFollowPageSchema,
  shopFollowProductPageSchema,
  type ShopFollowQuery,
  shopFollowQuerySchema,
  shopFollowStateSchema,
} from './schemas/shop-follow.schema';
import { ShopFollowService } from './shop-follow.service';

@ApiTags('Follow Shop')
@ApiBearerAuth()
@AuthenticatedAccess()
@Controller('shop-follows')
export class ShopFollowController {
  constructor(private readonly shopFollowService: ShopFollowService) {}
  @Get()
  @Serialize(shopFollowPageSchema)
  list(
    @CurrentUser() user: User,
    @Query({ schema: shopFollowQuerySchema }) query: ShopFollowQuery,
  ) {
    return this.shopFollowService.list(user.id, query);
  }
  @Get('products')
  @Serialize(shopFollowProductPageSchema)
  products(
    @CurrentUser() user: User,
    @Query({ schema: shopFollowQuerySchema }) query: ShopFollowQuery,
  ) {
    return this.shopFollowService.products(user.id, query);
  }
  @Get('shops/:shopId')
  @Serialize(shopFollowStateSchema)
  state(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
  ) {
    return this.shopFollowService.state(user.id, shopId);
  }
  @Put('shops/:shopId')
  @Serialize(shopFollowStateSchema)
  follow(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Body({ schema: shopFollowInputSchema }) _input: Record<string, never>,
  ) {
    return this.shopFollowService.follow(user.id, shopId);
  }
  @Delete('shops/:shopId')
  @Serialize(shopFollowStateSchema)
  unfollow(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
  ) {
    return this.shopFollowService.unfollow(user.id, shopId);
  }
}

@ApiTags('Follow Shop')
@ApiBearerAuth()
@AuthenticatedAccess()
@Controller('users/me/followed-shops')
export class FollowedShopsController {
  constructor(private readonly shopFollowService: ShopFollowService) {}

  @Get()
  @Serialize(shopFollowPageSchema)
  list(
    @CurrentUser() user: User,
    @Query({ schema: shopFollowQuerySchema }) query: ShopFollowQuery,
  ) {
    return this.shopFollowService.list(user.id, query);
  }
}

@ApiTags('Follow Shop')
@ApiBearerAuth()
@AuthenticatedAccess()
@Controller('shops/:shopId/follow')
export class ShopFollowAliasController {
  constructor(private readonly shopFollowService: ShopFollowService) {}

  @Get()
  @Serialize(shopFollowStateSchema)
  state(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
  ) {
    return this.shopFollowService.state(user.id, shopId);
  }

  @Put()
  @Serialize(shopFollowStateSchema)
  follow(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Body({ schema: shopFollowInputSchema }) _input: Record<string, never>,
  ) {
    return this.shopFollowService.follow(user.id, shopId);
  }

  @Delete()
  @Serialize(shopFollowStateSchema)
  unfollow(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
  ) {
    return this.shopFollowService.unfollow(user.id, shopId);
  }
}
