import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@src/core/database/prisma.service';
import { AppLogger } from '@src/core/logger/logger.service';
import { TradeOrderValidator } from './domain/trade-order.validator';
import { CreateTradeOrderDto } from './dto/create-trade-order.dto';
import { ErrorHandler } from '@src/core/base/error-handler.service';
import { TradeOrder } from '@prisma/client';

@Injectable()
export class TradeOrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly validator: TradeOrderValidator,
    private readonly errorHandler: ErrorHandler,
    private readonly logger: AppLogger,
  ) {
    this.logger.setContext(TradeOrderService.name);
  }

  async create(createTradeOrderDto: CreateTradeOrderDto): Promise<TradeOrder> {
    const { pair, type, side, price } = createTradeOrderDto;

    this.validator.validate(createTradeOrderDto);

    this.logger.log(
      `Creating a new ${type} ${side} order for ${pair} at price ${price}`,
    );

    try {
      const tradeOrder = await this.prisma.tradeOrder.create({
        data: createTradeOrderDto,
      });
      this.logger.log(
        `Trade order created successfully with ID: ${tradeOrder.id}`,
      );
      return tradeOrder;
    } catch (error: unknown) {
      this.errorHandler.handle(
        TradeOrderService.name,
        'create trade order',
        error,
        { pair, type, side },
      );
    }
  }

  async findAll(skip?: number, take?: number): Promise<TradeOrder[]> {
    this.logger.log('Fetching trade orders');
    try {
      return await this.prisma.tradeOrder.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: 'desc' },
        skip,
        take: take ?? 10,
      });
    } catch (error: unknown) {
      this.errorHandler.handle(
        TradeOrderService.name,
        'retrieve trade orders',
        error,
      );
    }
  }

  async findOne(id: string): Promise<TradeOrder> {
    this.logger.log(`Fetching trade order with ID: ${id}`);
    try {
      const tradeOrder = await this.prisma.tradeOrder.findFirst({
        where: { id, deletedAt: null },
      });

      if (!tradeOrder) {
        throw new NotFoundException(`Trade order with ID: ${id} not found`);
      }

      return tradeOrder;
    } catch (error: unknown) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.errorHandler.handle(
        TradeOrderService.name,
        `retrieve trade order with ID: ${id}`,
        error,
      );
    }
  }

  async update(
    id: string,
    updateTradeOrderDto: CreateTradeOrderDto,
  ): Promise<TradeOrder> {
    this.logger.log(`Updating trade order with ID: ${id}`);
    try {
      const currentOrder = await this.findOne(id);
      const mergedOrder = { ...currentOrder, ...updateTradeOrderDto };

      this.validator.validate(mergedOrder as CreateTradeOrderDto);

      return await this.prisma.tradeOrder.update({
        where: { id },
        data: updateTradeOrderDto,
      });
    } catch (error: unknown) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.errorHandler.handle(
        TradeOrderService.name,
        `update trade order with ID: ${id}`,
        error,
      );
    }
  }

  async remove(id: string): Promise<TradeOrder> {
    this.logger.log(`Deleting trade order with ID: ${id}`);
    try {
      await this.findOne(id);

      return await this.prisma.tradeOrder.update({
        where: { id },
        data: {
          status: 'cancelled',
          deletedAt: new Date(),
        },
      });
    } catch (error: unknown) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.errorHandler.handle(
        TradeOrderService.name,
        `delete trade order with ID: ${id}`,
        error,
      );
    }
  }
}
