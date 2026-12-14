import { test } from 'node:test';
import assert from 'node:assert/strict';
import { patternString, url, URLSchema } from '@mrhammo/funcddd';

test('patternString validates and brands matching strings', () => {
  const valid = patternString('ABC-123', /^[A-Z]+-[0-9]+$/, 'Ticket');
  assert.equal(valid.ok, true);
  if (valid.ok) assert.equal(valid.value, 'ABC-123');

  const invalid = patternString('abc', /^[A-Z]+$/, 'Uppercase value');
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.ok(Array.isArray(invalid.error.issues));
});

test('url accepts absolute HTTP and HTTPS URLs with URL components', () => {
  for (const value of [
    'https://example.com',
    'http://example.com:8080/path?query=value#section',
  ]) {
    const result = url(value);
    assert.equal(result.ok, true, value);
    if (result.ok) assert.equal(result.value, value);
  }
});

test('url rejects non-web, relative, malformed, and hostless inputs', () => {
  for (const value of [
    '/relative/path',
    'javascript:alert(1)',
    'ftp://example.com/file',
    'https://',
    'https:///path',
    'https://\\\\example.com',
    'https://\\t/example.com',
    `https://example.com${String.fromCharCode(92)}path`,
    `https://example.com${String.fromCharCode(9)}path`,
    `https://exa${String.fromCharCode(9)}mple.com`,
    'not a url',
  ]) {
    assert.equal(url(value).ok, false, value);
    assert.equal(URLSchema.safeParse(value).success, false, value);
  }
});
