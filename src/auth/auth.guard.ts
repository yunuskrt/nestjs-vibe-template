import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Authenticator, type RequestWithUser } from '@/auth/authenticator.js';
import { IsPublic } from '@/auth/public.decorator.js';
import { ApiException } from '@/common/api-exception.js';

// Global: a route needs a user unless it is @Public()
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authenticator: Authenticator,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride(IsPublic, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;
    // Sockets and queues authenticate on their own: refuse until they do
    if (context.getType() !== 'http') return false;

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const user = await this.authenticator.authenticate(request);
    if (!user) {
      throw new ApiException('unauthorized', 'Please sign in to continue.');
    }
    request.user = user;
    return true;
  }
}
