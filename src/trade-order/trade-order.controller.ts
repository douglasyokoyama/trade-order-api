import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateTradeOrderDto } from './dto/create-trade-order.dto';
import { TradeOrderService } from './trade-order.service';
import { TradeOrder } from '@prisma/client';

@ApiTags('trade-orders')
@Controller('trade-orders')
export class TradeOrderController {
  constructor(private readonly tradeOrderService: TradeOrderService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new trade order' })
  @ApiResponse({
    status: 201,
    description: 'The trade order has been successfully created.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  create(
    @Body() createTradeOrderDto: CreateTradeOrderDto,
  ): Promise<TradeOrder> {
    return this.tradeOrderService.create(createTradeOrderDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve all trade orders' })
  @ApiResponse({
    status: 200,
    description: 'List of trade orders retrieved successfully.',
  })
  @ApiQuery({ name: 'skip', required: false, type: Number })
  @ApiQuery({ name: 'take', required: false, type: Number })
  findAll(
    @Query('skip', new ParseIntPipe({ optional: true })) skip?: number,
    @Query('take', new ParseIntPipe({ optional: true })) take?: number,
  ): Promise<TradeOrder[]> {
    return this.tradeOrderService.findAll(skip, take);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retrieve a single trade order by ID' })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the trade order',
  })
  @ApiResponse({
    status: 200,
    description: 'The trade order has been successfully retrieved.',
  })
  @ApiResponse({ status: 404, description: 'Trade order not found.' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<TradeOrder> {
    return this.tradeOrderService.findOne(id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update an existing trade order' })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the trade order',
  })
  @ApiResponse({
    status: 200,
    description: 'The trade order has been successfully updated.',
  })
  @ApiResponse({ status: 400, description: 'Bad request.' })
  @ApiResponse({ status: 404, description: 'Trade order not found.' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTradeOrderDto: CreateTradeOrderDto,
  ): Promise<TradeOrder> {
    return this.tradeOrderService.update(id, updateTradeOrderDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a trade order' })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the trade order',
  })
  @ApiResponse({
    status: 204,
    description: 'The trade order has been successfully deleted.',
  })
  @ApiResponse({ status: 404, description: 'Trade order not found.' })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.tradeOrderService.remove(id);
  }
}
