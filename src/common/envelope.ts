import { z } from 'zod';
import { contract } from '@/common/contract.js';

export const apiErrorCodeSchema = z.enum([
  'invalid_input',
  'unauthorized',
  'forbidden',
  'not_found',
  'conflict',
  'rate_limited',
  'server_error',
]);
export type ApiErrorCode = z.infer<typeof apiErrorCodeSchema>;

export const fieldIssueSchema = z.object({
  path: z.string(),
  message: z.string(),
});
export type FieldIssue = z.infer<typeof fieldIssueSchema>;

export const apiErrorSchema = contract(
  'ApiError',
  z.object({
    code: apiErrorCodeSchema,
    message: z.string(),
    // Only with invalid_input: what to fix, never the value sent
    fields: z.array(fieldIssueSchema).optional(),
  }),
);
export type ApiError = z.infer<typeof apiErrorSchema>;

export const failureSchema = z.object({
  success: z.literal(false),
  error: apiErrorSchema,
});

export const successSchema = <S extends z.ZodType>(data: S) =>
  z.object({ success: z.literal(true), data });
