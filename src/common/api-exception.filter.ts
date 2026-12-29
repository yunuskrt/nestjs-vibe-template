import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApiException } from '@/common/api-exception.js';
import type { ApiError } from '@/common/envelope.js';
import { routeOf } from '@/common/request-log.js';

type Failure = { status: number; error: ApiError };

export const SERVER_ERROR_MESSAGE = 'Something went wrong. Please try again.';

const SERVER_ERROR: Failure = {
  status: HttpStatus.INTERNAL_SERVER_ERROR,
  error: { code: 'server_error', message: SERVER_ERROR_MESSAGE },
};

const INVALID_INPUT: ApiError = {
  code: 'invalid_input',
  message: 'The request was not valid.',
};

// Errors raised by Nest or a library get a fixed, safe message
const ERROR_BY_STATUS: Partial<Record<number, ApiError>> = {
  [HttpStatus.UNAUTHORIZED]: {
    code: 'unauthorized',
    message: 'Please sign in to continue.',
  },
  [HttpStatus.FORBIDDEN]: {
    code: 'forbidden',
    message: 'You are not allowed to do that.',
  },
  [HttpStatus.NOT_FOUND]: { code: 'not_found', message: 'Not found.' },
  [HttpStatus.CONFLICT]: {
    code: 'conflict',
    message: 'That conflicts with the current state.',
  },
  [HttpStatus.TOO_MANY_REQUESTS]: {
    code: 'rate_limited',
    message: 'Too many requests. Please try again later.',
  },
};

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ApiException');

  catch(exception: unknown, host: ArgumentsHost): void {
    // Sockets and queues need an error format of their own
    if (host.getType() !== 'http') throw exception;

    const http = host.switchToHttp();
    const response = http.getResponse<Response>();
    const { status, error } = this.toFailure(exception, http.getRequest());
    // A stream already under way can only be cut off
    if (response.headersSent) {
      response.destroy();
      return;
    }
    response.locals.errorCode = error.code;
    response.status(status).json({ success: false, error });
  }

  private toFailure(exception: unknown, request: Request): Failure {
    if (exception instanceof ApiException) {
      const { code, message, fields } = exception;
      const error = { code, message, ...(fields && { fields }) };
      return { status: exception.getStatus(), error };
    }

    if (exception instanceof HttpException && exception.getStatus() < 500) {
      const status = exception.getStatus();
      return { status, error: ERROR_BY_STATUS[status] ?? INVALID_INPUT };
    }

    // Server log only: its text may hold SQL, paths or user data
    this.logger.error(
      `Unhandled error on ${request.method} ${routeOf(request)}`,
      exception instanceof Error ? exception.stack : String(exception),
    );
    return SERVER_ERROR;
  }
}
