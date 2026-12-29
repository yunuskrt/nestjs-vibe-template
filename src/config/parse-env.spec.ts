import { formatEnvIssues, parseEnv } from '@/config/parse-env.js';

const keysOf = (raw: Record<string, string>) => {
  const result = parseEnv(raw);
  return result.success ? [] : result.error.map(({ key }) => key);
};

const dataOf = (raw: Record<string, string>) => {
  const result = parseEnv(raw);
  if (!result.success) throw new Error(formatEnvIssues(result.error));
  return result.data;
};

describe('parseEnv', () => {
  it('needs nothing set', () => {
    expect(dataOf({})).toMatchObject({
      NODE_ENV: 'development',
      PORT: 8080,
      CORS_ORIGINS: [],
      DOCS_ENABLED: true,
    });
  });

  it.each(['', 'abc', '80.5', '0', '65536'])('refuses PORT "%s"', (PORT) => {
    expect(keysOf({ PORT })).toEqual(['PORT']);
  });

  it('splits CORS_ORIGINS and keeps the origins only', () => {
    const CORS_ORIGINS = 'http://localhost:3000, https://app.example.com/x/';
    expect(dataOf({ CORS_ORIGINS }).CORS_ORIGINS).toEqual([
      'http://localhost:3000',
      'https://app.example.com',
    ]);
  });

  it.each(['*', 'app.example.com', 'ftp://example.com'])(
    'refuses the origin "%s"',
    (CORS_ORIGINS) => {
      expect(keysOf({ CORS_ORIGINS })).toEqual(['CORS_ORIGINS']);
    },
  );

  it.each([
    ['production', undefined, false],
    ['production', 'true', true],
    ['development', 'false', false],
  ])('in %s, DOCS_ENABLED=%s means %s', (NODE_ENV, given, expected) => {
    const raw = { NODE_ENV, ...(given && { DOCS_ENABLED: given }) };
    expect(dataOf(raw).DOCS_ENABLED).toBe(expected);
  });

  it('reports every bad key at once, never a value', () => {
    const result = parseEnv({ NODE_ENV: 'hunter2', PORT: 'hunter3' });
    if (result.success) throw new Error('expected a failure');
    const text = formatEnvIssues(result.error);
    expect(text).toMatch(/NODE_ENV: [\s\S]*PORT: /);
    expect(text).not.toMatch(/hunter/);
  });
});
