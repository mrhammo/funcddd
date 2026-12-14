import {
  patternStringSchema,
  url,
  URLSchema,
  type PatternString,
  type URL,
} from '../src/index.js';

const ticket: PatternString<'Ticket'> = patternStringSchema(
  /^[A-Z]+-[0-9]+$/,
  'Ticket',
).parse('ABC-123');

const validUrl: URL = URLSchema.parse('https://example.com/path');
const result = url('https://example.com');

if (result.ok) {
  const brandedUrl: URL = result.value;
  void brandedUrl;
}

// @ts-expect-error plain strings are not pattern-branded values
const invalidPattern: PatternString<'Ticket'> = 'ABC-123';
// @ts-expect-error plain strings are not URL values
const invalidUrl: URL = 'https://example.com';
void [ticket, validUrl, invalidPattern, invalidUrl];

const patternUrl: PatternString<'URL'> = patternStringSchema(
  /^https?:\/\//,
  'URL',
).parse('https://example.com');

// @ts-expect-error URL has a distinct brand from a pattern string named URL
const notUrl: URL = patternUrl;
// @ts-expect-error URL values don't expose the generic pattern-string brand
const notPatternString: PatternString<'URL'> = validUrl;

const loosePattern: PatternString<'URL'> = patternStringSchema(
  /.*/,
  'URL',
).parse('not a URL');

const patternResult = (await import('../src/values/pattern.js')).patternString(
  'ABC-123',
  /^[A-Z]+-[0-9]+$/,
  'Ticket',
);

if (patternResult.ok) {
  const assigned: PatternString<'Ticket'> = patternResult.value;
  void assigned;
}

void [notUrl, notPatternString, loosePattern];
