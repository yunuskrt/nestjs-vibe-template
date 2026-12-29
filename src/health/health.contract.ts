import { z } from 'zod';
import { contract } from '@/common/contract.js';

export const healthSchema = contract(
  'Health',
  z.object({ status: z.literal('ok') }),
);
export type Health = z.infer<typeof healthSchema>;
