import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createApp } from '@test/create-app.js';

describe('App (e2e)', () => {
  let app: NestExpressApplication;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createApp();
  });

  afterAll(() => app.close());

  it('answers GET /health without a user, uncached', async () => {
    const res = await http().get('/health').expect(200);
    expect(res.body).toEqual({ success: true, data: { status: 'ok' } });
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('answers an unknown route with the error envelope', async () => {
    const res = await http().get('/nope?token=abc').expect(404);
    expect(res.body).toEqual({
      success: false,
      error: { code: 'not_found', message: 'Not found.' },
    });
  });

  it('answers a malformed JSON body with invalid_input', async () => {
    const res = await http()
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);
    expect(res.body.error.code).toBe('invalid_input');
  });

  it('sends security headers and hides the framework', async () => {
    const { headers } = await http().get('/health');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-powered-by']).toBeUndefined();
  });

  it.each([
    ['a listed origin', 'http://localhost:3000', 'http://localhost:3000'],
    ['any other origin', 'https://evil.example', undefined],
  ])('answers %s in CORS terms', async (_, origin, allowed) => {
    const { headers } = await http().get('/health').set('Origin', origin);
    expect(headers['access-control-allow-origin']).toBe(allowed);
  });

  it('serves the OpenAPI document, with named schemas', async () => {
    const { body } = await http().get('/docs/openapi.json').expect(200);
    expect(body.paths['/health'].get.responses).toHaveProperty('200');
    expect(body.components.schemas).toHaveProperty('Health');
    expect(body.components.schemas).toHaveProperty('ApiError');
  });

  it('hides the docs when DOCS_ENABLED is off', async () => {
    const closed = await createApp({ env: { DOCS_ENABLED: false } });
    await request(closed.getHttpServer()).get('/docs').expect(404);
    await closed.close();
  });
});
