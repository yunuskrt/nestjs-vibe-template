import { Controller, Get, Header } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '@/auth/public.decorator.js';
import { ContractResponse } from '@/common/contract-response.js';
import { type Health, healthSchema } from '@/health/health.contract.js';

@ApiTags('health')
@Controller('health')
export class HealthController {
  // The process answers; it says nothing of a database
  @Public()
  @Get()
  @Header('Cache-Control', 'no-store')
  @ContractResponse(healthSchema)
  check(): Health {
    return { status: 'ok' };
  }
}
