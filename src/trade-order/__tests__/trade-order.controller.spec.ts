import { Test, TestingModule } from '@nestjs/testing';
import { TradeOrderController } from '../trade-order.controller';
import { TradeOrderService } from '../trade-order.service';

describe('TradeOrderController', () => {
  let controller: TradeOrderController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TradeOrderController],
      providers: [
        {
          provide: TradeOrderService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<TradeOrderController>(TradeOrderController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
