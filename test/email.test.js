import test from 'node:test';
import assert from 'node:assert/strict';
import { emailAddress } from '../dist/index.js';

test('emailAddress returns structured failure for non-string input', () => {
  const result = emailAddress(123);
  assert.equal(result.ok, false);
  assert.ok(Array.isArray(result.error.issues));
});

test('emailAddress practical ASCII contract', () => {
  assert.equal(emailAddress('').ok, false);
  const local = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&'*+/=?^_`{|}~-";
  assert.equal(emailAddress(`${local}@example.com`).ok, true);
  const exact = `${'a'.repeat(242)}@${'b'.repeat(7)}.com`;
  assert.equal(exact.length, 254);
  assert.equal(emailAddress(exact).ok, true);
  assert.equal(emailAddress(`${exact}x`).ok, false);
  for (const value of ['a.b.com', 'a@@b.com', '@b.com', 'a@', '"quoted"@b.com', '.a@b.com', 'a.@b.com', 'a@b..com', 'a@b-.com', 'a@b.com ', 'a@b.com\n', 'é@b.com']) {
    assert.equal(emailAddress(value).ok, false, value);
  }
  for (const value of ['a@example.com', 'first.last+tag@sub.example.co']) assert.equal(emailAddress(value).ok, true);
});
