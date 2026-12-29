import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@/auth/auth.guard.js';
import type { Authenticator } from '@/auth/authenticator.js';
import { Public } from '@/auth/public.decorator.js';

class Routes {
  @Public()
  open() {}

  closed() {}
}

@Public()
class OpenRoutes {
  route() {}
}

function setup(controller: object, handler: () => void, type = 'http') {
  const request: { user?: unknown } = {};
  const context = {
    getType: () => type,
    getClass: () => controller,
    getHandler: () => handler,
    switchToHttp: () => ({ getRequest: () => request }),
  } as unknown as ExecutionContext;
  const authenticate = vi.fn<Authenticator['authenticate']>();
  const guard = new AuthGuard(new Reflector(), { authenticate });
  return { request, context, authenticate, guard };
}

const { open, closed } = Routes.prototype;
const { route } = OpenRoutes.prototype;

describe('AuthGuard', () => {
  it.each([
    ['route', Routes, open],
    ['controller', OpenRoutes, route],
  ])('lets anyone through a @Public() %s', async (_, controller, handler) => {
    const { guard, context, authenticate } = setup(controller, handler);
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(authenticate).not.toHaveBeenCalled();
  });

  it('refuses any other route without a user', async () => {
    const { guard, context, authenticate } = setup(Routes, closed);
    authenticate.mockResolvedValue(null);
    await expect(guard.canActivate(context)).rejects.toMatchObject({
      code: 'unauthorized',
    });
  });

  it('puts the user on the request', async () => {
    const { guard, context, request, authenticate } = setup(Routes, closed);
    authenticate.mockResolvedValue({ id: 'u1' });
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(request.user).toEqual({ id: 'u1' });
  });

  it('refuses a socket or queue handler', async () => {
    const { guard, context } = setup(Routes, closed, 'ws');
    await expect(guard.canActivate(context)).resolves.toBe(false);
  });
});
