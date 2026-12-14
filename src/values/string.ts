import { z } from 'zod/mini';
import { Result } from '../result.js';

export const constrainedStringSchema = <
  Min extends number,
  Max extends number,
>(bounds: {
  minLength: Min;
  maxLength: Max;
}) => {
  const minLength = Math.max(1, bounds.minLength);
  const { maxLength } = bounds;

  return z
    .pipe(
      z.string(),
      z.transform((value: string) => value.trim()),
    )
    .check(
      z.minLength(minLength, {
        error: `Expected length ${minLength}-${maxLength}`,
      }),
      z.maxLength(maxLength, {
        error: `Expected length ${minLength}-${maxLength}`,
      }),
    )
    .brand<ConstrainedStringBrand<Min, Max>>() as z.ZodMiniType<
    ConstrainedString<Min, Max>
  >;
};

export type ConstrainedStringBrand<
  Min extends number,
  Max extends number,
> = `ConstrainedString<${Min},${Max}>`;

export type ConstrainedString<Min extends number, Max extends number> = string &
  z.$brand<ConstrainedStringBrand<Min, Max>>;

export type String50 = z.output<typeof String50Schema>;
export type String100 = z.output<typeof String100Schema>;
export type String255 = z.output<typeof String255Schema>;

export const String50Schema = constrainedStringSchema({
  minLength: 1,
  maxLength: 50,
});

export const String100Schema = constrainedStringSchema({
  minLength: 1,
  maxLength: 100,
});

export const String255Schema = constrainedStringSchema({
  minLength: 1,
  maxLength: 255,
});

export const constrainedString = <Min extends number, Max extends number>(
  value: string,
  bounds: { minLength: Min; maxLength: Max },
): Result<ConstrainedString<Min, Max>, z.core.$ZodError> => {
  const { minLength, maxLength } = bounds;

  const parsed = constrainedStringSchema({ minLength, maxLength }).safeParse(
    value,
  );

  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};

const parseResult = <S extends z.ZodMiniType>(
  schema: S,
  value: string,
): Result<z.output<S>, z.core.$ZodError> => {
  const parsed = schema.safeParse(value);

  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};

export const string50 = (value: string): Result<String50, z.core.$ZodError> =>
  parseResult(String50Schema, value);
export const string100 = (value: string): Result<String100, z.core.$ZodError> =>
  parseResult(String100Schema, value);
export const string255 = (value: string): Result<String255, z.core.$ZodError> =>
  parseResult(String255Schema, value);
