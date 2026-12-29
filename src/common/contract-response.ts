import {
  applyDecorators,
  type CallHandler,
  type ExecutionContext,
  HttpCode,
  HttpStatus,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ApiDefaultResponse, ApiResponse } from '@nestjs/swagger';
import { map, type Observable } from 'rxjs';
import type { z } from 'zod';
import { failureSchema, successSchema } from '@/common/envelope.js';

const ResponseSchema = Reflector.createDecorator<z.ZodType>();
const IsRaw = Reflector.createDecorator<boolean>();

// Declares, checks and documents what a route returns
export function ContractResponse(
  schema: z.ZodType,
  { status = HttpStatus.OK }: { status?: HttpStatus } = {},
) {
  return applyDecorators(
    ResponseSchema(schema),
    HttpCode(status),
    ApiResponse({
      status,
      description: 'Success',
      standardSchema: successSchema(schema),
    }),
    ApiDefaultResponse({
      description: 'Any failure',
      standardSchema: failureSchema,
    }),
  );
}

// For files, streams, redirects and bodies a third party fixes
export const RawResponse = () => IsRaw(true);

// Global. Wraps every result as { success: true, data }
@Injectable()
export class ContractResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const handler = context.getHandler();
    if (this.reflector.get(IsRaw, handler)) return next.handle();

    const route = `${context.getClass().name}.${handler.name}`;
    const schema = this.reflector.get(ResponseSchema, handler);
    // Fail closed: an undeclared shape could leak a private field
    if (!schema) throw new Error(`${route} has no @ContractResponse`);

    return next.handle().pipe(
      map((value: unknown) => {
        const result = schema.safeParse(value ?? null);
        if (result.success) return { success: true, data: result.data };

        // Paths and codes only: the value may be private
        const issues = result.error.issues
          .map((issue) => `${issue.path.join('.')}:${issue.code}`)
          .join(', ');
        throw new Error(`${route} returned an off-contract value: ${issues}`);
      }),
    );
  }
}
