import type { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const QUIET_ROUTES = new Set(['/health']);

// The pattern, never the address: that can hold personal data
export function routeOf(request: Request): string {
  const route = request.route as { path?: unknown } | undefined;
  return typeof route?.path === 'string' ? route.path : 'unmatched';
}

// One line per request, written when the response ends
export function requestLog(logger: Logger) {
  return (request: Request, response: Response, next: NextFunction): void => {
    const startedAt = performance.now();
    response.once('close', () => {
      const route = routeOf(request);
      if (QUIET_ROUTES.has(route)) return;
      const code: unknown = response.locals.errorCode;
      logger.log('Request', {
        method: request.method,
        route,
        status: response.statusCode,
        ms: Math.round(performance.now() - startedAt),
        ...(typeof code === 'string' && { code }),
        // The client left before the answer
        ...(!response.writableFinished && { isAborted: true }),
      });
    });
    next();
  };
}
