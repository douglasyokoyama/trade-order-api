import { Test, TestingModule } from '@nestjs/testing';
import { TradeOrderService } from '../trade-order.service';
import { PrismaService } from '@src/core/database/prisma.service';
import { TradeOrderValidator } from '../domain/trade-order.validator';
import { ErrorHandler } from '@src/core/base/error-handler.service';
import { AppLogger } from '@src/core/logger/logger.service';

describe('TradeOrderService', () => {
  let service: TradeOrderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TradeOrderService,
        {
          provide: PrismaService,
          useValue: {
            tradeOrder: {
              create: jest.fn(),
              findMany: jest.fn(),
              findFirstOrThrow: jest.fn(),
              update: jest.fn(),
              delete: jest.fn(),
            },
          },
        },
        {
          provide: TradeOrderValidator,
          useValue: { validate: jest.fn() },
        },
        {
          provide: ErrorHandler,
          useValue: { handle: jest.fn() },
        },
        {
          provide: AppLogger,
          useValue: { log: jest.fn(), error: jest.fn(), setContext: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<TradeOrderService>(TradeOrderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
