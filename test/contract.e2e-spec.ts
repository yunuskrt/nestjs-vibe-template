import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { z } from 'zod';
import type { AuthUser } from '@/auth/authenticator.js';
import { CurrentUser } from '@/auth/current-user.decorator.js';
import { Public } from '@/auth/public.decorator.js';
import { ApiException } from '@/common/api-exception.js';
import { SERVER_ERROR_MESSAGE } from '@/common/api-exception.filter.js';
import { contract } from '@/common/contract.js';
import { ContractResponse, RawResponse } from '@/common/contract-response.js';
import { createApp } from '@test/create-app.js';

const itemSchema = contract(
  'TestItem',
  z.object({ id: z.string(), name: z.string() }),
);
const createItemSchema = contract(
  'TestCreateItem',
  z.object({ name: z.string().min(1) }),
);
type CreateItem = z.infer<typeof createItemSchema>;
const pageSchema = z.object({ limit: z.coerce.number().int().max(50) });

// Test-only routes: they prove what every real route gets
@Public()
@Controller('test-items')
class TestItemsController {
  @Get()
  @ContractResponse(pageSchema)
  list(@Query({ schema: pageSchema }) query: z.infer<typeof pageSchema>) {
    return query;
  }

  @Post()
  @ContractResponse(itemSchema, { status: HttpStatus.CREATED })
  create(@Body({ schema: createItemSchema }) body: CreateItem) {
    return { id: 'i1', ...body, passwordHash: 'private' };
  }

  @Get('nothing')
  @ContractResponse(z.null())
  nothing() {}

  @Get('raw')
  @RawResponse()
  raw() {
    return 'plain text';
  }

  @Get('off-contract')
  @ContractResponse(itemSchema)
  offContract() {
    return { id: 7, name: 'private' };
  }

  @Get('undeclared-output')
  undeclaredOutput() {
    return { passwordHash: 'private' };
  }

  @Get('undeclared-input/:id')
  @ContractResponse(z.null())
  undeclaredInput(@Param('id') _id: string) {}

  @Get('refused')
  @ContractResponse(z.null())
  refused() {
    throw new ApiException('conflict', 'That name is taken.');
  }

  @Get('framework-error')
  @ContractResponse(z.null())
  frameworkError() {
    throw new ConflictException('duplicate key value (email)=(a@b.c)');
  }

  @Get('crash')
  @ContractResponse(z.null())
  crash() {
    throw new Error('connect ECONNREFUSED postgres://admin:hunter2@db');
  }
}

@Controller('test-private')
class TestPrivateController {
  @Get()
  @ContractResponse(z.object({ id: z.string() }))
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}

const controllers = [TestItemsController, TestPrivateController];

describe('Contract (e2e)', () => {
  let app: NestExpressApplication;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    app = await createApp({ controllers });
  });

  afterAll(() => app.close());

  describe('input', () => {
    it('hands the handler parsed, coerced values', async () => {
      const res = await http().get('/test-items?limit=5').expect(200);
      expect(res.body).toEqual({ success: true, data: { limit: 5 } });
    });

    it('names each bad field, and never echoes the value', async () => {
      const res = await http().get('/test-items?limit=hunter2').expect(400);
      expect(res.body.error).toEqual({
        code: 'invalid_input',
        message: 'The request was not valid.',
        fields: [{ path: 'limit', message: expect.any(String) }],
      });
      expect(res.text).not.toContain('hunter2');
    });

    it('refuses a parameter that declares no schema', async () => {
      await http().get('/test-items/undeclared-input/1').expect(500);
    });
  });

  describe('output', () => {
    it('drops a field the contract does not declare', async () => {
      const res = await http()
        .post('/test-items')
        .send({ name: 'Lamp' })
        .expect(201);
      expect(res.body.data).toEqual({ id: 'i1', name: 'Lamp' });
    });

    it('sends data: null for a route that returns nothing', async () => {
      const res = await http().get('/test-items/nothing').expect(200);
      expect(res.body).toEqual({ success: true, data: null });
    });

    it('leaves a raw route alone', async () => {
      const res = await http().get('/test-items/raw').expect(200);
      expect(res.text).toBe('plain text');
    });

    it.each(['off-contract', 'undeclared-output'])(
      'answers 500 and leaks nothing for %s',
      async (path) => {
        const res = await http().get(`/test-items/${path}`).expect(500);
        expect(res.text).not.toContain('private');
      },
    );
  });

  describe('errors', () => {
    it('sends an ApiException as it is', async () => {
      const res = await http().get('/test-items/refused').expect(409);
      expect(res.body.error).toEqual({
        code: 'conflict',
        message: 'That name is taken.',
      });
    });

    it('replaces the message of a framework error', async () => {
      const res = await http().get('/test-items/framework-error').expect(409);
      expect(res.body.error.code).toBe('conflict');
      expect(res.text).not.toContain('a@b.c');
    });

    it('hides an unexpected error', async () => {
      const res = await http().get('/test-items/crash').expect(500);
      expect(res.body.error).toEqual({
        code: 'server_error',
        message: SERVER_ERROR_MESSAGE,
      });
    });
  });

  describe('auth', () => {
    it('refuses a route that is not @Public()', async () => {
      const res = await http().get('/test-private').expect(401);
      expect(res.body.error.code).toBe('unauthorized');
    });

    it('hands the user to the handler', async () => {
      const signedIn = await createApp({ controllers, user: { id: 'u1' } });
      const res = await request(signedIn.getHttpServer())
        .get('/test-private')
        .expect(200);
      expect(res.body.data).toEqual({ id: 'u1' });
      await signedIn.close();
    });
  });

  it('documents each route from its schemas', async () => {
    const { body } = await http().get('/docs/openapi.json').expect(200);
    const { post } = body.paths['/test-items'];
    const ref = (id: string) => ({ $ref: `#/components/schemas/${id}` });
    expect(post.requestBody.content['application/json'].schema).toEqual(
      ref('TestCreateItem'),
    );
    const created = post.responses['201'].content['application/json'].schema;
    expect(created.properties.data).toEqual(ref('TestItem'));
    expect(post.responses).toHaveProperty('default');
  });
});
