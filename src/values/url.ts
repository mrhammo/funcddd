import { z } from 'zod/mini';
import { Result } from '../result.js';
import { patternStringSchema } from './pattern.js';

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Used as a nominal type brand.
declare const urlBrand: unique symbol;

export type URL = string & z.$brand<typeof urlBrand>;

export const URLSchema = patternStringSchema(
  /^https?:\/\/[^/?#\\\s]+(?=[/?#]|$)/i,
  'HttpURL',
)
  .check(z.url({ error: 'Invalid URL' }))
  .brand<typeof urlBrand>();

export const url = (value: string): Result<URL, z.core.$ZodError> => {
  const parsed = URLSchema.safeParse(value);

  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};
