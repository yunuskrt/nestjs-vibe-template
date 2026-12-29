import { EventEmitter } from 'node:events';
import type { Logger } from '@nestjs/common';
import type { Request, Response } from 'express';
import { requestLog } from '@/common/request-log.js';

function lineFor(route: string | undefined, response: object = {}) {
  const log = vi.fn();
  const next = vi.fn();
  const request = {
    method: 'GET',
    originalUrl: '/users/ada@example.com?token=abc',
    route: route && { path: route },
  };
  const res = Object.assign(new EventEmitter(), {
    statusCode: 200,
    locals: {},
    writableFinished: true,
    ...response,
  });
  requestLog({ log } as unknown as Logger)(
    request as unknown as Request,
    res as unknown as Response,
    next,
  );
  expect(next).toHaveBeenCalledOnce();
  res.emit('close');
  return log.mock.calls[0]?.[1] as object | undefined;
}

describe('requestLog', () => {
  it('writes the route pattern, never the address', () => {
    const line = lineFor('/users/:email');
    expect(line).toEqual({
      method: 'GET',
      route: '/users/:email',
      status: 200,
      ms: expect.any(Number),
    });
  });

  it('marks an unknown route, its error code and an abort', () => {
    const line = lineFor(undefined, {
      statusCode: 404,
      locals: { errorCode: 'not_found' },
      writableFinished: false,
    });
    expect(line).toMatchObject({
      route: 'unmatched',
      code: 'not_found',
      isAborted: true,
    });
  });

  it('skips the health check', () => {
    expect(lineFor('/health')).toBeUndefined();
  });
});
