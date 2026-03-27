import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { AppLogger } from '@src/core/logger/logger.service';

@Catch()
export class ExceptionsFilter implements ExceptionFilter {
  constructor(
    private readonly logger: AppLogger,
    private readonly configService: ConfigService,
  ) {
    this.logger.setContext(ExceptionsFilter.name);
  }

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let exceptionResponse: string | object;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      exceptionResponse = exception.getResponse();
    } else {
      exceptionResponse = {
        message: (exception as Error).message || 'Internal server error',
      };
    }

    let message: string | string[];

    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
    ) {
      message = (exceptionResponse as { message: string | string[] }).message;
    } else if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else {
      message = JSON.stringify(exceptionResponse);
    }

    const isDevelopment =
      this.configService.get<string>('NODE_ENV') === 'development';

    const errorBody: {
      statusCode: number;
      timestamp: string;
      path: string;
      message: string | string[];
      stack?: string;
    } = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: message,
    };

    if (isDevelopment && exception instanceof Error) {
      errorBody.stack = exception.stack;
    }

    const logMessage = Array.isArray(message) ? message.join(', ') : message;
    const stack = exception instanceof Error ? exception.stack : undefined;

    this.logger.error(
      `${request.method} ${request.url} ${status} - ${logMessage}`,
      stack,
    );

    response.status(status).json(errorBody);
  }
}
