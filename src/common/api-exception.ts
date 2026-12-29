import { HttpException, HttpStatus } from '@nestjs/common';
import type { ApiErrorCode, FieldIssue } from '@/common/envelope.js';

const STATUS_BY_CODE: Record<ApiErrorCode, HttpStatus> = {
  invalid_input: HttpStatus.BAD_REQUEST,
  unauthorized: HttpStatus.UNAUTHORIZED,
  forbidden: HttpStatus.FORBIDDEN,
  not_found: HttpStatus.NOT_FOUND,
  conflict: HttpStatus.CONFLICT,
  rate_limited: HttpStatus.TOO_MANY_REQUESTS,
  server_error: HttpStatus.INTERNAL_SERVER_ERROR,
};

// The one error services throw. The client reads its message
export class ApiException extends HttpException {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly fields?: FieldIssue[],
  ) {
    super(message, STATUS_BY_CODE[code]);
  }
}
