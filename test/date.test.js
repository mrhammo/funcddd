import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unixMs, unixMsSchema, formatUtcTimestamp, formatCalendarDate } from '@mrhammo/funcddd';

test('unix milliseconds validate Date range integer and retain instant', () => {
  const zero = unixMs(0);
  assert.equal(zero.ok, true);
  if (zero.ok) assert.equal(zero.value, 0);
  const invalid = unixMs(1.5);
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.ok(invalid.error.issues.length > 0);
  for (const x of [NaN, Infinity, 1.5, 8640000000000001]) assert.equal(unixMs(x).ok, false);
  assert.equal(unixMsSchema.safeParse(-8640000000000000).success, true);
});
test('date formatters produce UTC timestamp and timezone calendar date', () => {
 const instant = unixMs(Date.UTC(2024,0,1,1)).value;
 assert.equal(formatUtcTimestamp(instant), '2024-01-01T01:00:00.000Z');
 assert.equal(formatCalendarDate(instant, 'America/Los_Angeles'), '2023-12-31');
 assert.equal(formatCalendarDate(instant), '2024-01-01');
 assert.equal(formatCalendarDate(unixMs(-59042995200000).value), '0099-01-01');
 assert.equal(formatCalendarDate(unixMs(-62167219200000).value), '0000-01-01');
 assert.equal(formatCalendarDate(unixMs(-62198755200000).value), '-000001-01-01');
 assert.equal(formatCalendarDate(unixMs(253402300800000).value), '+010000-01-01');
 assert.equal(formatCalendarDate(instant, 'Etc/GMT+1'), '2024-01-01');
 assert.equal(
  formatCalendarDate(unixMs(Date.UTC(2024, 0, 1, 1)).value, 'Etc/GMT+1'),
  '2024-01-01',
 );
 for (const timezone of ['bad-zone', '+01:00', '-0230', '−02:30']) {
  assert.throws(() => formatCalendarDate(instant, timezone), /timezone/i);
 }
});
