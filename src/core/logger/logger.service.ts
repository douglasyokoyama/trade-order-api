import { ConsoleLogger, Injectable, Scope } from '@nestjs/common';
import * as winston from 'winston';

@Injectable({ scope: Scope.TRANSIENT })
export class AppLogger extends ConsoleLogger {
  private readonly winstonLogger: winston.Logger;

  constructor() {
    super('App');

    const consoleFormat = winston.format.combine(
      winston.format.colorize(),
      winston.format.printf((info) => {
        const { level, message, timestamp, context, stack } = info;
        // eslint-disable-next-line
        const stackTrace = stack ? `\n${stack}` : '';
        // eslint-disable-next-line
        return `${timestamp}${context} ${level}: ${message}${stackTrace}`;
      }),
    );

    this.winstonLogger = winston.createLogger({
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
      ),
      transports: [new winston.transports.Console({ format: consoleFormat })],
    });
  }

  override log(message: string, context?: string) {
    this.winstonLogger.info(message, { context: context ?? this.context });
  }

  override error(message: string, stack?: string, context?: string) {
    this.winstonLogger.error(message, {
      stack,
      context: context ?? this.context,
    });
  }

  override warn(message: string, context?: string) {
    this.winstonLogger.warn(message, { context: context ?? this.context });
  }

  override debug(message: string, context?: string) {
    this.winstonLogger.debug(message, { context: context ?? this.context });
  }

  override verbose(message: string, context?: string) {
    this.winstonLogger.verbose(message, { context: context ?? this.context });
  }
}
