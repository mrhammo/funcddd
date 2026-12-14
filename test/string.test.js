import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  constrainedString,
  constrainedStringSchema,
  string50,
  string100,
  string255,
} from '@mrhammo/funcddd';

describe('constrainedString', () => {
  const make = (value) =>
    constrainedString(value, { minLength: 2, maxLength: 4 });
  it('accepts exact minimum and maximum boundaries', () => {
    assert.equal(make('ab').value, 'ab');
    assert.equal(make('abcd').value, 'abcd');
  });
  it('rejects too-short and too-long values with requested and measured lengths', () => {
    assert.equal(make('a').ok, false);
    assert.match(make('abcde').error.issues[0].message, /2-4/);
  });
  it('snapshots mutable bounds when creating a schema', () => {
    const bounds = { minLength: 0, maxLength: 2 };
    const schema = constrainedStringSchema(bounds);
    bounds.maxLength = 5;
    assert.equal(schema.safeParse('abc').success, false);
  });
  it('exports schemas with safeParse and Result values with map', () => {
    assert.equal(
      constrainedStringSchema({ minLength: 1, maxLength: 2 }).safeParse('a')
        .success,
      true,
    );
    assert.equal(make('ab').map((value) => value.toUpperCase()).value, 'AB');
  });
  it('retains structured Zod issues on failures, including fixed helpers', () => {
    const invalid = constrainedString(123, { minLength: 1, maxLength: 3 });
    assert.equal(invalid.ok, false);
    assert.ok(invalid.error instanceof Error);
    assert.ok(Array.isArray(invalid.error.issues));
    const fixed = string50('x'.repeat(51));
    assert.equal(fixed.ok, false);
    assert.ok(Array.isArray(fixed.error.issues));
  });
  it('trims input before applying length constraints and returns the trimmed value', () => {
    assert.equal(
      constrainedString('  ab  ', { minLength: 2, maxLength: 2 }).value,
      'ab',
    );
    assert.equal(
      constrainedString('   ', { minLength: 1, maxLength: 2 }).ok,
      false,
    );
    assert.equal(string50(`  ${'x'.repeat(50)}  `).value, 'x'.repeat(50));
  });

  it('requires a non-empty trimmed string and rejects nullish input', () => {
    assert.equal(
      constrainedString('', { minLength: 0, maxLength: 0 }).ok,
      false,
    );
    assert.equal(
      constrainedString('   ', { minLength: 0, maxLength: 10 }).ok,
      false,
    );
    assert.equal(
      constrainedString(null, { minLength: 1, maxLength: 10 }).ok,
      false,
    );
    assert.equal(
      constrainedString(undefined, { minLength: 1, maxLength: 10 }).ok,
      false,
    );
    assert.equal(string255('').ok, false);
    assert.equal(string255('   ').ok, false);
    assert.equal(
      constrainedString('😀', { minLength: 1, maxLength: 1 }).value,
      '😀',
    );
  });
  it('provides 50-, 100-, and 255-character maximum helpers', () => {
    assert.equal(string50('x'.repeat(50)).ok, true);
    const tooLong = string50('x'.repeat(51));
    assert.equal(tooLong.ok, false);
    assert.match(tooLong.error.issues[0].message, /1-50/);
    assert.equal(string100('x'.repeat(100)).ok, true);
    assert.equal(string100('x'.repeat(101)).ok, false);
    assert.equal(string255('x'.repeat(255)).ok, true);
  });

  it('returns ordinary primitive strings and supports the 255-character helper', () => {
    const result = string255('plain');
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(typeof result.value, 'string');
    assert.equal(string255('x'.repeat(256)).ok, false);
  });
});
