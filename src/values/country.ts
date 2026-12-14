import countries from 'i18n-iso-countries/index.js';
import { Result } from '../result.js';
import { z } from 'zod/mini';

const countryCodeInput = z.string().check(
  z.refine(
    (value) =>
      /^[A-Za-z]{2}$/.test(value) && countries.isValid(value.toUpperCase()),
    {
      error: 'Country code is not recognized by the ISO 3166-1 alpha-2 dataset',
    },
  ),
);

export const CountryCodeSchema = z
  .pipe(
    countryCodeInput,
    z.transform((value) => value.toUpperCase()),
  )
  .brand<'CountryCode'>();
export type CountryCode = z.output<typeof CountryCodeSchema>;

export const countryCode = (
  value: string,
): Result<CountryCode, z.core.$ZodError> => {
  const parsed = CountryCodeSchema.safeParse(value);
  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};
