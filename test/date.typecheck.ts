import { unixMs, UnixMs, formatCalendarDate } from '../src/index.js';
const result = unixMs(42);

if (result.ok) {
  const date: UnixMs = result.value;
  formatCalendarDate(date);
  // @ts-expect-error raw numbers are not branded instants
  formatCalendarDate(42);
}
