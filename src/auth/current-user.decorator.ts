import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { AuthUser, RequestWithUser } from '@/auth/authenticator.js';

// The user AuthGuard found; never one the client names
export const CurrentUser = createParamDecorator(
  (_: unknown, context: ExecutionContext): AuthUser => {
    const { user } = context.switchToHttp().getRequest<RequestWithUser>();
    if (!user) throw new Error('@CurrentUser() needs a route with a user');
    return user;
  },
);
