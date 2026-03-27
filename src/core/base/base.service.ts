import { HttpException, Injectable } from '@nestjs/common';
import { AppLogger } from '@src/core/logger/logger.service';

@Injectable()
export abstract class BaseService {
  constructor(protected readonly logger: AppLogger) {}

  protected handleError(
    operation: string,
    error: unknown,
    metadata?: Record<string, unknown>,
  ): never {
    const message = this.getErrorMessage(error);
    const stack = error instanceof Error ? error.stack : undefined;
    const isHttpException = error instanceof HttpException;
    const logContext = metadata ? JSON.stringify(metadata) : undefined;
    const logPrefix = `[${operation.toUpperCase()}]`;

    if (isHttpException) {
      if (error.getStatus() < 500) {
        this.logger.warn(`${logPrefix} Client error: ${message}`, logContext);
      } else {
        this.logger.error(
          `${logPrefix} Server error: ${message}`,
          stack,
          logContext,
        );
      }
      throw error;
    }

    this.logger.error(
      `${logPrefix} Unexpected failure: ${message}`,
      stack,
      logContext,
    );
    throw error;
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    if (typeof error === 'string') {
      return error;
    }

    return JSON.stringify(error);
  }
}
