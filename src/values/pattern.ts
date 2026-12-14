import { z } from 'zod/mini';
import { Result } from '../result.js';

export const patternStringSchema = <Name extends string>(
  pattern: RegExp,
  name: Name,
) =>
  z
    .string()
    .check(z.regex(pattern, { error: `Invalid ${name}` }))
    .brand<Name>();

export type PatternString<Name extends string> = string & z.$brand<Name>;

export const patternString = <Name extends string>(
  value: string,
  pattern: RegExp,
  name: Name,
): Result<PatternString<Name>, z.core.$ZodError> => {
  const schema = patternStringSchema(pattern, name);
  const parsed = schema.safeParse(value);

  return parsed.success
    ? Result.ok(parsed.data as PatternString<Name>)
    : Result.error(parsed.error);
};
