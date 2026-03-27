import { OrderSide, OrderStatus, OrderType } from '@prisma/client';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';

export class CreateTradeOrderDto {
  @IsEnum(OrderSide)
  @IsNotEmpty()
  side: OrderSide;

  @IsEnum(OrderType)
  @IsNotEmpty()
  type: OrderType;

  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  amount: number;

  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  price: number;

  @IsString()
  @IsNotEmpty()
  pair: string;

  @IsEnum(OrderStatus)
  @IsOptional()
  status?: OrderStatus;
}
