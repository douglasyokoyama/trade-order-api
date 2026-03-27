import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import configuration from '@src/core/config/configuration';
import { CoreModule } from '@src/core/core.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ExceptionsFilter } from './core/filters/exceptions.filter';
import { RequestLoggerMiddleware } from './core/middleware/request-logger.middleware';
import { TradeOrderModule } from './trade-order/trade-order.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    CoreModule,
    TradeOrderModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: ExceptionsFilter,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes('*');
  }
}
