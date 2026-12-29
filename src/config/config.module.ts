import { Global, Module } from '@nestjs/common';
import { loadEnv } from '@/config/load-env.js';

// Inject it as `@Inject(ENV) private readonly env: Env`
export const ENV = Symbol('ENV');

@Global()
@Module({
  providers: [{ provide: ENV, useFactory: loadEnv }],
  exports: [ENV],
})
export class ConfigModule {}
