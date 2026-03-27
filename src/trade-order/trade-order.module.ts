import { Module } from '@nestjs/common';
import { TradeOrderService } from './trade-order.service';
import { TradeOrderController } from './trade-order.controller';
import { TradeOrderValidator } from '@src/trade-order/domain/trade-order.validator';

@Module({
  controllers: [TradeOrderController],
  providers: [TradeOrderService, TradeOrderValidator],
})
export class TradeOrderModule {}
