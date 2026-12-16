import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { CurrentUser, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { User } from '@/modules/user/entities';

import { OrderSettlementService } from './order-settlement.service';
import { acceptOrderSchema, orderSchema } from './schemas/order.schema';

@ApiTags('Order receipt and settlement')
@ApiBearerAuth()
@AuthenticatedAccess()
@Controller()
export class OrderSettlementController {
  constructor(
    private readonly orderSettlementService: OrderSettlementService,
  ) {}

  @Post('orders/:id/confirm-receipt')
  @HttpCode(200)
  @Serialize(orderSchema)
  confirmReceipt(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: acceptOrderSchema }) _input: Record<string, never>,
  ) {
    return this.orderSettlementService.confirmReceipt(user.id, id);
  }
}
