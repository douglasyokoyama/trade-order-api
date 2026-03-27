import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateTradeOrderDto } from '../dto/create-trade-order.dto';
import { Prisma } from '@prisma/client';

// MARKET_PRICES should be retrieved from an external source
export const MARKET_PRICES: Record<string, number> = {
  BTCUSD: 100150.4,
  EURUSD: 1.035,
  ETHUSD: 3310,
};

@Injectable()
export class TradeOrderValidator {
  validate(dto: CreateTradeOrderDto): void {
    const { pair, amount, price, type, side } = dto;

    // 1. Fundamental Input Validations
    if (!amount || this.toNumber(amount) <= 0) {
      throw new BadRequestException('Amount must be greater than 0');
    }

    if (!['buy', 'sell'].includes(side)) {
      throw new BadRequestException(
        `Invalid side: '${side}'. Must be 'buy' or 'sell'`,
      );
    }

    if (!['limit', 'market', 'stop'].includes(type)) {
      throw new BadRequestException(
        `Invalid type: '${type}'. Must be 'limit', 'market', or 'stop'`,
      );
    }

    // 2. Pair Presence Validation
    const marketPrice = MARKET_PRICES[pair];
    if (marketPrice === undefined) {
      throw new BadRequestException(
        `Unsupported trading pair: ${pair}. Supported pairs: ${Object.keys(MARKET_PRICES).join(', ')}`,
      );
    }

    // 3. Price Validation logic (Part 3)
    this.validatePriceConstraints(
      type,
      side,
      this.toNumber(price),
      marketPrice,
    );
  }

  private validatePriceConstraints(
    type: string,
    side: string,
    price: number,
    marketPrice: number,
  ): void {
    // Market orders execute at current price, no validation needed
    if (type === 'market') return;

    const constraints: Record<
      string,
      Record<string, { isValid: boolean; error: string }>
    > = {
      limit: {
        buy: {
          isValid: price < marketPrice,
          error: `Buy limit price (${price}) must be lower than current market price (${marketPrice})`,
        },
        sell: {
          isValid: price > marketPrice,
          error: `Sell limit price (${price}) must be higher than current market price (${marketPrice})`,
        },
      },
      stop: {
        buy: {
          isValid: price > marketPrice,
          error: `Buy stop price (${price}) must be higher than current market price (${marketPrice})`,
        },
        sell: {
          isValid: price < marketPrice,
          error: `Sell stop price (${price}) must be lower than current market price (${marketPrice})`,
        },
      },
    };

    const constraint = constraints[type]?.[side];
    if (constraint && !constraint.isValid) {
      throw new BadRequestException(constraint.error);
    }
  }

  private toNumber(value: number | Prisma.Decimal | string): number {
    if (value instanceof Prisma.Decimal) {
      return value.toNumber();
    }
    return Number(value);
  }
}
