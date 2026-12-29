import type { z } from 'zod';

const ids = new Set<string>();

// Names a schema in the OpenAPI document. Two schemas under one
// name would overwrite each other there without a warning
export function contract<S extends z.ZodType>(id: string, schema: S): S {
  if (ids.has(id)) throw new Error(`Duplicate contract id: ${id}`);
  ids.add(id);
  return schema.meta({ id });
}
