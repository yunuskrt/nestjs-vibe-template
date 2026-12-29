import { z } from 'zod';
import { contract } from '@/common/contract.js';

describe('contract', () => {
  it('names the schema and leaves its rules alone', () => {
    const schema = contract('SpecItem', z.object({ id: z.string() }));
    expect(schema.meta()).toMatchObject({ id: 'SpecItem' });
    expect(schema.safeParse({ id: 7 }).success).toBe(false);
  });

  it('refuses a name already in use', () => {
    contract('SpecTwice', z.string());
    expect(() => contract('SpecTwice', z.number())).toThrow(
      'Duplicate contract id: SpecTwice',
    );
  });
});
