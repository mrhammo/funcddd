import currencyCodes from 'currency-codes';
import { Result } from '../result.js';
import { z } from 'zod/mini';
import { decimalValueSchema } from './number.js';

const CURRENT_CURRENCY_DIGITS: Readonly<Record<string, number>> = {
  XAD: 2,
  XCG: 2,
};

export type Money = z.output<typeof MoneySchema>;

const MoneyValueSchema = z
  .object({
    amount: z
      .number()
      .check(z.gte(-Number.MAX_SAFE_INTEGER), z.lte(Number.MAX_SAFE_INTEGER)),
    currency: z.string().check(z.regex(/^[A-Z]{3}$/)),
  })
  .check(
    z.refine(
      (value) => {
        try {
          const record = currencyCodes.code(value.currency);

          if (!record && !(value.currency in CURRENT_CURRENCY_DIGITS)) {
            return false;
          }

          const precision =
            CURRENT_CURRENCY_DIGITS[value.currency] ??
            record?.digits ??
            new Intl.NumberFormat('en', {
              style: 'currency',
              currency: value.currency,
            }).resolvedOptions().maximumFractionDigits;

          return decimalValueSchema({
            min: -Number.MAX_SAFE_INTEGER,
            max: Number.MAX_SAFE_INTEGER,
            precision: precision ?? 2,
          }).safeParse(value.amount).success;
        } catch {
          return false;
        }
      },
      { message: 'Invalid money amount or ISO currency' },
    ),
  )
  .brand<'Money'>();

export const MoneySchema = z.readonly(MoneyValueSchema);

export const money = (value: {
  amount: number;
  currency: string;
}): Result<Money, z.core.$ZodError> => {
  const parsed = MoneySchema.safeParse(value);

  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};
