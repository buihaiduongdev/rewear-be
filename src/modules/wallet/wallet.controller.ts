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

import { CurrentUser, Serialize } from '@/common/decorators';
import { uuidSchema } from '@/common/schemas/request.schema';
import { AuthenticatedAccess } from '@/modules/authorization/decorators/authenticated-access.decorator';
import { User } from '@/modules/user/entities';

import {
  type WalletCheckoutInput,
  walletCheckoutInputSchema,
  walletCheckoutViewSchema,
  type WalletQueryInput,
  walletQuerySchema,
  walletViewSchema,
} from './schemas/wallet.schema';
import { WalletCheckoutService } from './wallet-checkout.service';
import { WalletService } from './wallet.service';

@ApiTags('Wallet')
@ApiBearerAuth()
@AuthenticatedAccess()
@Controller()
export class WalletController {
  constructor(
    private readonly walletService: WalletService,
    private readonly walletCheckoutService: WalletCheckoutService,
  ) {}

  @Get('wallet/mine')
  @Serialize(walletViewSchema)
  mine(
    @CurrentUser() user: User,
    @Query({ schema: walletQuerySchema }) input: WalletQueryInput,
  ) {
    return this.walletService.mine(user.id, input);
  }

  @Post('checkouts/:id/payments/wallet')
  @HttpCode(200)
  @Serialize(walletCheckoutViewSchema)
  pay(
    @CurrentUser() user: User,
    @Param('id', { schema: uuidSchema }) id: string,
    @Body({ schema: walletCheckoutInputSchema }) input: WalletCheckoutInput,
  ) {
    return this.walletCheckoutService.pay(user.id, id, input);
  }
}
