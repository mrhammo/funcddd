import { Result } from '../result.js';
import { z } from 'zod/mini';

export type DecimalValueBrand<
  Min extends number,
  Max extends number,
  Precision extends number,
> = `DecimalValue<${Min},${Max},${Precision}>`;

export type DecimalValue<
  Min extends number,
  Max extends number,
  Precision extends number,
> = number & z.$brand<DecimalValueBrand<Min, Max, Precision>>;

export const decimalValueSchema = <
  Min extends number,
  Max extends number,
  Precision extends number,
>(bounds: {
  min: Min;
  max: Max;
  precision: Precision;
}) => {
  const { min, max, precision } = bounds;

  if (!Number.isFinite(min) || !Number.isFinite(max) || min > max) {
    throw new RangeError('Decimal bounds must be finite and ordered');
  }

  if (!Number.isSafeInteger(precision) || precision < 0) {
    throw new RangeError(
      'Decimal precision must be a non-negative safe integer',
    );
  }

  return z
    .number()
    .check(
      z.gte(min, { error: `Expected a number at least ${min}` }),
      z.lte(max, { error: `Expected a number at most ${max}` }),
      z.refine(
        (value) => {
          if (!Number.isFinite(value)) {
            return false;
          }

          const text = value.toString().toLowerCase();
          const [mantissa, exponentText] = text.split('e');
          const fractionDigits = mantissa.split('.')[1]?.length ?? 0;
          const exponent = Number(exponentText ?? 0);

          return Math.max(0, fractionDigits - exponent) <= precision;
        },
        {
          message: `Expected a finite number between ${min} and ${max} with at most ${precision} fractional digits`,
        },
      ),
    )
    .brand<DecimalValueBrand<Min, Max, Precision>>() as z.ZodMiniType<
    DecimalValue<Min, Max, Precision>
  >;
};

export const decimalValue = <
  Min extends number,
  Max extends number,
  Precision extends number,
>(
  value: number,
  bounds: { min: Min; max: Max; precision: Precision },
): Result<DecimalValue<Min, Max, Precision>, z.core.$ZodError> => {
  const parsed = decimalValueSchema(bounds).safeParse(value);

  return parsed.success
    ? Result.ok(parsed.data as DecimalValue<Min, Max, Precision>)
    : Result.error(parsed.error);
};

export const PositiveNumberSchema = z
  .number()
  .check(
    z.refine((value) => Number.isSafeInteger(value) && value >= 1, {
      message: 'Expected a positive safe integer',
    }),
  )
  .brand<'PositiveNumber'>();

export type PositiveNumber = z.output<typeof PositiveNumberSchema>;

export const NegativeNumberSchema = z
  .number()
  .check(
    z.refine((value) => Number.isSafeInteger(value) && value <= -1, {
      message: 'Expected a negative safe integer',
    }),
  )
  .brand<'NegativeNumber'>();

export type NegativeNumber = z.output<typeof NegativeNumberSchema>;

export const constrainedNumberSchema = <
  Min extends number,
  Max extends number,
>(bounds: {
  min: Min;
  max: Max;
}) => {
  const { min, max } = bounds;

  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min > max) {
    throw new RangeError('Number bounds must be ordered safe integers');
  }

  return z
    .number()
    .check(
      z.refine(
        (value) => Number.isSafeInteger(value) && value >= min && value <= max,
        {
          message: `Expected a safe integer between ${min} and ${max}`,
        },
      ),
    )
    .brand<ConstrainedNumberBrand<Min, Max>>();
};

export type ConstrainedNumberBrand<
  Min extends number,
  Max extends number,
> = `ConstrainedNumber<${Min},${Max}>`;

export type ConstrainedNumber<Min extends number, Max extends number> = number &
  z.$brand<ConstrainedNumberBrand<Min, Max>>;

export const constrainedNumber = <Min extends number, Max extends number>(
  value: number,
  bounds: { min: Min; max: Max },
): Result<ConstrainedNumber<Min, Max>, z.core.$ZodError> => {
  const parsed = constrainedNumberSchema(bounds).safeParse(value);

  return parsed.success
    ? Result.ok(parsed.data as ConstrainedNumber<Min, Max>)
    : Result.error(parsed.error);
};

export const PercentageSchema = constrainedNumberSchema({ min: 0, max: 100 });
export type Percentage = z.output<typeof PercentageSchema>;

export const percentage = (
  value: number,
): Result<Percentage, z.core.$ZodError> => {
  const parsed = PercentageSchema.safeParse(value);
  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};

const parseResult = <S extends z.ZodMiniType>(
  schema: S,
  value: number,
): Result<z.output<S>, z.core.$ZodError> => {
  const parsed = schema.safeParse(value);

  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};

export const positiveNumber = (
  value: number,
): Result<PositiveNumber, z.core.$ZodError> =>
  parseResult(PositiveNumberSchema, value);

export const negativeNumber = (
  value: number,
): Result<NegativeNumber, z.core.$ZodError> =>
  parseResult(NegativeNumberSchema, value);
