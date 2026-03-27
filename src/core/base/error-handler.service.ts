import { HttpException, Injectable, Scope } from '@nestjs/common';
import { AppLogger } from '@src/core/logger/logger.service';

@Injectable({ scope: Scope.TRANSIENT })
export class ErrorHandler {
  constructor(private readonly logger: AppLogger) {}

  public handle(
    context: string,
    operation: string,
    error: unknown,
    metadata?: Record<string, unknown>,
  ): never {
    this.logger.setContext(context);
    const message = this.getErrorMessage(error);
    const stack = error instanceof Error ? error.stack : undefined;

    const isHttpException = error instanceof HttpException;

    if (isHttpException) {
      if (error.getStatus() < 500) {
        this.logger.warn(
          `[${operation.toUpperCase()}] Client error: ${message}`,
          metadata ? JSON.stringify(metadata) : undefined,
        );
      } else {
        this.logger.error(
          `[${operation.toUpperCase()}] Server error: ${message}`,
          stack,
          metadata ? JSON.stringify(metadata) : undefined,
        );
      }
      throw error;
    }

    this.logger.error(
      `[${operation.toUpperCase()}] Unexpected failure: ${message}`,
      stack,
      metadata ? JSON.stringify(metadata) : undefined,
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
