import { Result } from '../result.js';
import { z } from 'zod/mini';

export type UnixMs = number & z.$brand<'UnixMs'>;

const MAX_DATE_TIMESTAMP = 8_640_000_000_000_000;

export const unixMsSchema = z
  .number()
  .check(
    z.int({ error: 'Expected an integer Unix millisecond timestamp' }),
    z.gte(-MAX_DATE_TIMESTAMP, {
      error: 'Timestamp is earlier than the JavaScript Date range',
    }),
    z.lte(MAX_DATE_TIMESTAMP, {
      error: 'Timestamp is later than the JavaScript Date range',
    }),
  )
  .brand<'UnixMs'>();

export const unixMs = (value: number): Result<UnixMs, z.core.$ZodError> => {
  const parsed = unixMsSchema.safeParse(value);

  return parsed.success
    ? Result.ok(parsed.data as UnixMs)
    : Result.error(parsed.error);
};

export const formatUtcTimestamp = (instant: UnixMs): string =>
  new Date(instant).toISOString();

export const formatCalendarDate = (
  instant: UnixMs,
  timeZone = 'UTC',
): string => {
  if (/^[+\-\u2212]\d{2}(?::?\d{2})?$/.test(timeZone)) {
    throw new RangeError(`Expected an IANA timezone identifier: ${timeZone}`);
  }

  let formatter: Intl.DateTimeFormat;

  try {
    formatter = new Intl.DateTimeFormat('en-CA-u-ca-gregory-nu-latn', {
      timeZone,
      era: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch (cause) {
    throw new RangeError(`Invalid timezone identifier: ${timeZone}`, { cause });
  }

  const parts = Object.fromEntries(
    formatter
      .formatToParts(new Date(instant))
      .map(({ type, value }) => [type, value]),
  );

  const displayYear = Number(parts.year);
  const isoYear = parts.era === 'BC' ? 1 - displayYear : displayYear;

  const year =
    isoYear >= 0 && isoYear <= 9999
      ? String(isoYear).padStart(4, '0')
      : `${isoYear < 0 ? '-' : '+'}${String(Math.abs(isoYear)).padStart(6, '0')}`;

  return `${year}-${parts.month}-${parts.day}`;
};
