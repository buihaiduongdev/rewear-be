import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { CoinRewardService } from './coin-reward.service';
import { CoinRewardWorker } from './coin-reward.worker';
import { CoinController } from './coin.controller';
import { CoinService } from './coin.service';
import { CoinAccount, CoinTransaction } from './entities';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([CoinAccount, CoinTransaction])],
  controllers: [CoinController],
  providers: [CoinService, CoinRewardService, CoinRewardWorker],
  exports: [CoinService, CoinRewardService],
})
export class CoinsModule {}
