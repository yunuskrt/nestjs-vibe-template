import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AuthModule } from '@/auth/auth.module.js';
import { ApiExceptionFilter } from '@/common/api-exception.filter.js';
import { ContractResponseInterceptor } from '@/common/contract-response.js';
import { ContractValidationPipe } from '@/common/contract-validation.pipe.js';
import { ConfigModule } from '@/config/config.module.js';
import { HealthModule } from '@/health/health.module.js';

@Module({
  // Feature modules go last, in alphabetical order
  imports: [ConfigModule, AuthModule, HealthModule],
  // Providers, not app.useGlobal*(): every test on AppModule gets them
  providers: [
    { provide: APP_PIPE, useClass: ContractValidationPipe },
    { provide: APP_INTERCEPTOR, useClass: ContractResponseInterceptor },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
  ],
})
export class AppModule {}
