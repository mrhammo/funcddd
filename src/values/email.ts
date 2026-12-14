import { z } from 'zod/mini';
import { Result } from '../result.js';

const EMAIL_PATTERN =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;

export const EmailAddressSchema = z
  .string()
  .check(
    z.minLength(1, { error: 'Email must not be empty' }),
    z.maxLength(254, { error: 'Email must be at most 254 characters' }),
    z.regex(EMAIL_PATTERN, { error: 'Invalid email address' }),
  )
  .brand<'EmailAddress'>();

export type EmailAddress = z.output<typeof EmailAddressSchema>;

export const emailAddress = (
  value: string,
): Result<EmailAddress, z.core.$ZodError> => {
  const p = EmailAddressSchema.safeParse(value);

  return p.success ? Result.ok(p.data) : Result.error(p.error);
};
