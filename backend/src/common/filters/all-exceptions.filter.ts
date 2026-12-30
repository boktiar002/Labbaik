import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

import { QueryFailedError } from 'typeorm';
import type { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();

    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();

      const body = exception.getResponse();

      message =
        typeof body === 'string'
          ? body
          : (
              body as {
                message?: string | string[];
              }
            ).message ?? exception.message;
    } else if (
      exception instanceof QueryFailedError &&
      (
        exception.driverError as {
          code?: string;
        }
      ).code === '23505'
    ) {
      status = HttpStatus.CONFLICT;
      message = 'This value already exists';
    }

    response.status(status).json({
      statusCode: status,
      error: HttpStatus[status],
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}