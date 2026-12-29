import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export const DOCS_PATH = 'docs';
export const OPENAPI_PATH = 'docs/openapi.json';

export function setupDocs(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('<Project Name> API')
    .setDescription('Every response is { success, data } or { success, error }')
    .setVersion('1.0')
    .build();

  SwaggerModule.setup(
    DOCS_PATH,
    app,
    () => SwaggerModule.createDocument(app, config),
    { jsonDocumentUrl: OPENAPI_PATH, raw: ['json'] },
  );
}
