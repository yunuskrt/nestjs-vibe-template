import { Injectable } from '@nestjs/common';
import type { Request } from 'express';

// Grows with the project: roles, tenant, plan
export type AuthUser = { id: string };

export type RequestWithUser = Request & { user?: AuthUser };

// Turns a request's credentials into a user, or null
export abstract class Authenticator {
  abstract authenticate(request: Request): Promise<AuthUser | null>;
}

// The default until the project picks a provider: nobody signs in
@Injectable()
export class DenyAllAuthenticator extends Authenticator {
  authenticate(): Promise<null> {
    return Promise.resolve(null);
  }
}
