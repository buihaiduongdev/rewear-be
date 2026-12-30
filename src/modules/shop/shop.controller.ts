import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import {
  ApiPaginationQuery,
  Paginate,
  type PaginateQuery,
} from 'nestjs-paginate';

import { CurrentUser, Roles, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { RequirePermission } from '@/modules/authorization/decorators/permission.decorator';
import { PublicAccess } from '@/modules/authorization/decorators/public-access.decorator';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import { Shop } from './entities';
import {
  SHOP_FOLLOW_PAGINATION_CONFIG,
  SHOP_PAGINATION_CONFIG,
} from './pagination.config';
import {
  publicShopDetailSchema,
  shopListSchema,
  shopMemberListSchema,
  shopMembershipSchema,
  shopSchema,
} from './schemas';
import {
  acceptedShopMemberSchema,
  adminShopDetailSchema,
  type CreateShopInput,
  createShopSchema,
  inviteSchema,
  type InviteShopMemberInput,
  shopFollowInputSchema,
  shopFollowPageSchema,
  shopFollowStateSchema,
  shopInvitationListSchema,
  shopInvitationSchema,
  type UpdateShopInput,
  updateShopSchema,
  type UpdateShopStatusInput,
  updateShopStatusSchema,
} from './schemas/shop.schema';
import { ShopService } from './shop.service';

@ApiTags('Shops')
@Controller()
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @ApiBearerAuth()
  @AuthenticatedAccess()
  @ApiPaginationQuery(SHOP_FOLLOW_PAGINATION_CONFIG)
  @Get('users/me/followed-shops')
  @Serialize(shopFollowPageSchema)
  findFollowedShops(
    @CurrentUser() user: User,
    @Paginate() query: PaginateQuery,
  ) {
    return this.shopService.findFollowedShops(user.id, query);
  }
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Get('shops/:shopId/follow')
  @Serialize(shopFollowStateSchema)
  followState(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
  ) {
    return this.shopService.followState(user.id, shopId);
  }
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Put('shops/:shopId/follow')
  @Serialize(shopFollowStateSchema)
  follow(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Body({ schema: shopFollowInputSchema }) _input: Record<string, never>,
  ) {
    return this.shopService.follow(user.id, shopId);
  }
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Delete('shops/:shopId/follow')
  @Serialize(shopFollowStateSchema)
  unfollow(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
  ) {
    return this.shopService.unfollow(user.id, shopId);
  }

  @Get('shops')
  @PublicAccess()
  @ApiPaginationQuery(SHOP_PAGINATION_CONFIG)
  @Serialize(shopListSchema)
  findAll(@Paginate() query: PaginateQuery) {
    return this.shopService.findAll(query);
  }

  @Get('shops/admin')
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @ApiPaginationQuery(SHOP_PAGINATION_CONFIG)
  @Serialize(shopListSchema)
  adminFindAll(@Paginate() query: PaginateQuery) {
    return this.shopService.findAll(query, true);
  }

  @Get('shops/admin/:shopId')
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(adminShopDetailSchema)
  adminFindOne(@Param('shopId', { schema: uuidSchema }) shopId: string) {
    return this.shopService.adminFindOne(shopId);
  }

  @Patch('shops/admin/:shopId/status')
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Serialize(shopSchema)
  adminUpdateStatus(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Body({ schema: updateShopStatusSchema }) input: UpdateShopStatusInput,
  ) {
    return this.shopService.updateStatus(shopId, input.status);
  }

  @Get('shops/me')
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Serialize(shopMembershipSchema)
  findMine(@CurrentUser() currentUser: User) {
    return this.shopService.findMyMembership(currentUser.id);
  }

  @Get('shops/:shopId')
  @PublicAccess()
  @Serialize(publicShopDetailSchema)
  findOne(@Param('shopId', { schema: uuidSchema }) id: string) {
    return this.shopService.findOne(id);
  }

  @Post('shops')
  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Serialize(shopSchema, { status: HttpStatus.CREATED })
  create(
    @CurrentUser() currentUser: User,
    @Body({ schema: createShopSchema }) input: CreateShopInput,
  ): Promise<Shop> {
    return this.shopService.create(currentUser.id, input);
  }

  @Patch('shops/:shopId')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.SHOP_UPDATE)
  @Serialize(shopSchema)
  update(
    @CurrentUser() currentUser: User,
    @Param('shopId', { schema: uuidSchema }) id: string,
    @Body({ schema: updateShopSchema }) input: UpdateShopInput,
  ): Promise<Shop> {
    return this.shopService.update(id, currentUser.id, input);
  }

  @Get('shops/:shopId/members')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Serialize(shopMemberListSchema)
  findMembers(@Param('shopId', { schema: uuidSchema }) id: string) {
    return this.shopService.findMembers(id);
  }

  @Delete('shops/:shopId/members/:memberId')
  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @HttpCode(HttpStatus.NO_CONTENT)
  removeMember(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('memberId', { schema: uuidSchema }) memberId: string,
  ): Promise<void> {
    return this.shopService.removeMember(shopId, memberId);
  }

  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Post('shops/:shopId/invitations')
  @Serialize(shopInvitationSchema, { status: HttpStatus.CREATED })
  invite(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Body({ schema: inviteSchema }) input: InviteShopMemberInput,
  ) {
    return this.shopService.invite(shopId, input);
  }

  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Get('shops/:shopId/invitations')
  @Serialize(shopInvitationListSchema)
  list(@Param('shopId', { schema: uuidSchema }) shopId: string) {
    return this.shopService.findInvitations(shopId);
  }

  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Post('shops/:shopId/leave')
  @HttpCode(HttpStatus.NO_CONTENT)
  leave(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
  ) {
    return this.shopService.leave(shopId, user.id);
  }

  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Get('shop-invitations/me')
  @Serialize(shopInvitationListSchema)
  findMyInvitations(@CurrentUser() user: User) {
    return this.shopService.findMyInvitations(user.id);
  }

  @ApiBearerAuth()
  @RequirePermission(SHOP_PERMISSIONS.SHOP_OWNER)
  @Post('shops/:shopId/invitations/:invitationId/revoke')
  @HttpCode(HttpStatus.NO_CONTENT)
  revoke(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('invitationId', { schema: uuidSchema }) invitationId: string,
  ) {
    return this.shopService.revoke(shopId, invitationId);
  }

  @ApiBearerAuth()
  @AuthenticatedAccess()
  @Post('shop-invitations/:invitationId/accept')
  @HttpCode(HttpStatus.OK)
  @Serialize(acceptedShopMemberSchema)
  accept(
    @CurrentUser() user: User,
    @Param('invitationId', { schema: uuidSchema }) invitationId: string,
  ) {
    return this.shopService.accept(user.id, invitationId);
  }
}
