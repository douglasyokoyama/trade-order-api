import { Global, Module } from '@nestjs/common';
import { AppLogger } from './logger/logger.service';
import { ErrorHandler } from './base/error-handler.service';
import { PrismaService } from './database/prisma.service';

@Global()
@Module({
  providers: [AppLogger, ErrorHandler, PrismaService],
  exports: [AppLogger, ErrorHandler, PrismaService],
})
export class CoreModule {}
