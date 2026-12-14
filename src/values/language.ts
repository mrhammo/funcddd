import { Result } from '../result.js';
import { z } from 'zod/mini';

const languageCodeInput = z.string().check(
  z.refine(
    (value) => {
      try {
        return Intl.getCanonicalLocales(value).length === 1;
      } catch {
        return false;
      }
    },
    { error: 'Invalid BCP 47 language tag supported by Intl' },
  ),
);

export const LanguageCodeSchema = z
  .pipe(
    languageCodeInput,
    z.transform((value) => Intl.getCanonicalLocales(value)[0] ?? value),
  )
  .brand<'LanguageCode'>();
export type LanguageCode = z.output<typeof LanguageCodeSchema>;

export const languageCode = (
  value: string,
): Result<LanguageCode, z.core.$ZodError> => {
  const parsed = LanguageCodeSchema.safeParse(value);
  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};
