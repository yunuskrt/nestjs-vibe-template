import {
  type ArgumentMetadata,
  Injectable,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { ApiException } from '@/common/api-exception.js';
import type { FieldIssue } from '@/common/envelope.js';

type Issues = Parameters<
  NonNullable<
    NonNullable<
      ConstructorParameters<typeof StandardSchemaValidationPipe>[0]
    >['exceptionFactory']
  >
>[0];

const toFieldIssue = ({ path = [], message }: Issues[number]): FieldIssue => ({
  path: path
    .map((part) => String(typeof part === 'object' ? part.key : part))
    .join('.'),
  message,
});

// Global. Validates every input that declares a `schema`
@Injectable()
export class ContractValidationPipe extends StandardSchemaValidationPipe {
  constructor() {
    super({
      exceptionFactory: (issues) =>
        new ApiException(
          'invalid_input',
          'The request was not valid.',
          issues.map(toFieldIssue),
        ),
    });
  }

  override transform<T>(value: T, metadata: ArgumentMetadata): Promise<T> {
    // Fail closed: input with no schema would reach the handler raw
    if (metadata.type !== 'custom' && !metadata.schema) {
      const name = metadata.data ? `('${metadata.data}')` : '()';
      throw new Error(`@${metadata.type}${name} has no schema`);
    }
    return super.transform(value, metadata);
  }
}
