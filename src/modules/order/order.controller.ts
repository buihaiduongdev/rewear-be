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
import { SHOP_PERMISSIONS } from '@/modules/authorization/constants';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { RequirePermission } from '@/modules/authorization/decorators/permission.decorator';
import { User } from '@/modules/user/entities';
import { UserRole } from '@/modules/user/enums';

import { ORDER_PAYMENT_METHOD } from './constants/order.constant';
import { OrderService } from './order.service';
import {
  acceptOrderSchema,
  type CancelOrderInput,
  cancelOrderSchema,
  type OrderListInput,
  orderListInputSchema,
  orderListSchema,
  orderSchema,
  type RejectOrderInput,
  rejectOrderSchema,
  type RevenueAnalyticsQuery,
  revenueAnalyticsQuerySchema,
  revenueAnalyticsSchema,
} from './schemas/order.schema';

@ApiTags('Orders')
@ApiBearerAuth()
@Controller()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @AuthenticatedAccess()
  @Get('orders/mine')
  @Serialize(orderListSchema)
  buyerList(
    @CurrentUser() user: User,
    @Query({ schema: orderListInputSchema }) input: OrderListInput,
  ) {
    return this.orderService.buyerList(user.id, input);
  }

  @AuthenticatedAccess()
  @Get('orders/:id')
  @Serialize(orderSchema)
  buyerDetail(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.orderService.buyerDetail(user.id, id);
  }

  @AuthenticatedAccess()
  @Post('orders/:id/wallet/cancel')
  @HttpCode(200)
  @Serialize(orderSchema)
  cancelWalletOrder(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: cancelOrderSchema }) input: CancelOrderInput,
  ) {
    return this.orderService.cancelBuyerOrder(
      user.id,
      id,
      ORDER_PAYMENT_METHOD.WALLET,
      input.reason,
    );
  }

  @AuthenticatedAccess()
  @Post('orders/:id/payos/cancel')
  @HttpCode(200)
  @Serialize(orderSchema)
  cancelPayosOrder(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: cancelOrderSchema }) input: CancelOrderInput,
  ) {
    return this.orderService.cancelBuyerOrder(
      user.id,
      id,
      ORDER_PAYMENT_METHOD.PAYOS,
      input.reason,
    );
  }

  @RequirePermission(SHOP_PERMISSIONS.ORDER_VIEW)
  @Get('shops/:shopId/orders')
  @Serialize(orderListSchema)
  shopList(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Query({ schema: orderListInputSchema }) input: OrderListInput,
  ) {
    return this.orderService.shopList(user.id, shopId, input);
  }

  @RequirePermission(SHOP_PERMISSIONS.ORDER_VIEW)
  @Get('shops/:shopId/orders/:id')
  @Serialize(orderSchema)
  shopDetail(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
  ) {
    return this.orderService.shopDetail(user.id, shopId, id);
  }

  @RequirePermission(SHOP_PERMISSIONS.ORDER_UPDATE)
  @Post('shops/:shopId/orders/:id/accept')
  @HttpCode(200)
  @Serialize(orderSchema)
  accept(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: acceptOrderSchema }) _input: Record<string, never>,
  ) {
    return this.orderService.accept(user.id, shopId, id);
  }

  @RequirePermission(SHOP_PERMISSIONS.ORDER_UPDATE)
  @Post('shops/:shopId/orders/:id/reject')
  @HttpCode(200)
  @Serialize(orderSchema)
  reject(
    @CurrentUser() user: User,
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: rejectOrderSchema }) input: RejectOrderInput,
  ) {
    return this.orderService.reject(user.id, shopId, id, input);
  }

  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Get('admin/orders')
  @Serialize(orderListSchema)
  adminList(@Query({ schema: orderListInputSchema }) input: OrderListInput) {
    return this.orderService.adminList(input);
  }

  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Get('admin/orders/:id')
  @Serialize(orderSchema)
  adminDetail(@Param('id', { schema: uuidSchema }) id: string) {
    return this.orderService.adminDetail(id);
  }

  @AuthenticatedAccess()
  @Roles(UserRole.ADMIN)
  @Get('admin/analytics/revenue')
  @Serialize(revenueAnalyticsSchema)
  adminRevenueAnalytics(
    @Query({ schema: revenueAnalyticsQuerySchema })
    query: RevenueAnalyticsQuery,
  ) {
    return this.orderService.revenueAnalytics({}, query.days);
  }

  @RequirePermission(SHOP_PERMISSIONS.ORDER_VIEW)
  @Get('shops/:shopId/analytics/revenue')
  @Serialize(revenueAnalyticsSchema)
  shopRevenueAnalytics(
    @Param('shopId', { schema: uuidSchema }) shopId: string,
    @Query({ schema: revenueAnalyticsQuerySchema })
    query: RevenueAnalyticsQuery,
  ) {
    return this.orderService.revenueAnalytics({ shopId }, query.days);
  }
}
