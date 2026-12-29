import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from '@/auth/auth.guard.js';
import { Authenticator, DenyAllAuthenticator } from '@/auth/authenticator.js';

@Module({
  providers: [
    // Replace with the project's provider
    { provide: Authenticator, useClass: DenyAllAuthenticator },
    { provide: APP_GUARD, useClass: AuthGuard },
  ],
})
export class AuthModule {}
