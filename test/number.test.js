import test from 'node:test';
import assert from 'node:assert/strict';
import {
  positiveNumber,
  negativeNumber,
  constrainedNumber,
  PositiveNumberSchema,
  NegativeNumberSchema,
  constrainedNumberSchema,
  decimalValue,
  decimalValueSchema,
} from '@mrhammo/funcddd';

test('decimal values enforce inclusive bounds and maximum fractional precision', () => {
  assert.equal(decimalValue(0, { min: 0, max: 10, precision: 2 }).ok, true);
  assert.equal(decimalValue(10, { min: 0, max: 10, precision: 2 }).ok, true);
  assert.equal(decimalValue(1.23, { min: 0, max: 10, precision: 2 }).ok, true);
  assert.equal(
    decimalValue(1.234, { min: 0, max: 10, precision: 2 }).ok,
    false,
  );
  assert.equal(decimalValue(-1.25, { min: -2, max: 0, precision: 2 }).ok, true);
  assert.equal(decimalValue(-1.234, { min: -2, max: 0, precision: 2 }).ok, false);
  assert.equal(decimalValue(-0.0000000123, { min: -1, max: 0, precision: 9 }).ok, false);
  assert.equal(decimalValue(1.01, { min: 1.02, max: 10, precision: 2 }).ok, false);
  assert.equal(decimalValue(9.99, { min: 0, max: 9.98, precision: 2 }).ok, false);
  const invalid = decimalValue(1.234, { min: 0, max: 10, precision: 2 });
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.ok(Array.isArray(invalid.error.issues));
  assert.equal(
    decimalValueSchema({ min: 1e-7, max: 1e-7, precision: 7 }).safeParse(1e-7)
      .success,
    true,
  );
  assert.equal(
    decimalValueSchema({ min: 1e21, max: 1e21, precision: 0 }).safeParse(1e21)
      .success,
    true,
  );
});

test('decimal values reject invalid numbers, bounds, and precision', () => {
  for (const value of [NaN, Infinity, -Infinity, '1', null]) {
    assert.equal(
      decimalValue(value, { min: 0, max: 1, precision: 2 }).ok,
      false,
    );
  }
  for (const bounds of [
    { min: 2, max: 1, precision: 2 },
    { min: 0, max: Infinity, precision: 2 },
    { min: 0, max: 1, precision: -1 },
    { min: 0, max: 1, precision: 1.5 },
    { min: 0, max: 1, precision: Number.MAX_SAFE_INTEGER + 1 },
  ]) {
    assert.throws(() => decimalValueSchema(bounds), RangeError);
  }
});

test('positive safe integer endpoints and excludes zero', () => {
  for (const value of [1, Number.MAX_SAFE_INTEGER])
    assert.equal(positiveNumber(value).ok, true);
  for (const value of [0, -1]) assert.equal(positiveNumber(value).ok, false);
});
test('negative safe integer endpoints and excludes zero', () => {
  for (const value of [-1, Number.MIN_SAFE_INTEGER])
    assert.equal(negativeNumber(value).ok, true);
  for (const value of [0, 1]) assert.equal(negativeNumber(value).ok, false);
});
test('integer and numeric validation', () => {
  for (const value of [
    1.5,
    Number.MAX_SAFE_INTEGER + 1,
    NaN,
    Infinity,
    -Infinity,
    '1',
    null,
  ]) {
    assert.equal(positiveNumber(value).ok, false);
    assert.equal(negativeNumber(value).ok, false);
  }
});
test('constrained bounds inclusive and invalid bounds rejected', () => {
  const schema = constrainedNumberSchema({ min: 2, max: 4 });
  assert.equal(schema.safeParse(2).success, true);
  assert.equal(schema.safeParse(4).success, true);
  const valid = constrainedNumber(3, { min: 2, max: 4 });
  assert.equal(valid.ok, true);
  if (valid.ok) assert.equal(valid.value, 3);
  assert.equal(constrainedNumber(5, { min: 2, max: 4 }).ok, false);
  const invalidValue = constrainedNumber(1, { min: 2, max: 4 });
  assert.equal(invalidValue.ok, false);
  if (!invalidValue.ok) assert.ok(Array.isArray(invalidValue.error.issues));
  for (const bounds of [
    { min: 1.5, max: 3 },
    { min: 4, max: 3 },
    { min: 1, max: Number.MAX_SAFE_INTEGER + 1 },
  ]) {
    assert.throws(() => constrainedNumberSchema(bounds), RangeError);
  }
});
test('constrained schema snapshots getter-backed bounds before validating', () => {
  let maxReads = 0;
  const bounds = {
    min: 2,
    get max() {
      maxReads += 1;
      return maxReads === 1 ? 4 : -0.5;
    },
  };
  const schema = constrainedNumberSchema(bounds);
  assert.equal(schema.safeParse(0).success, false);
});

test('schemas exported and enforce numeric ranges', () => {
  assert.equal(PositiveNumberSchema.safeParse(1).success, true);
  assert.equal(NegativeNumberSchema.safeParse(-1).success, true);
  const bounds = { min: 2, max: 4 };
  const snapshot = constrainedNumberSchema(bounds);
  bounds.max = 10;
  assert.equal(snapshot.safeParse(5).success, false);
});

test('percentages accept whole-number inclusive bounds only', async () => {
  const { percentage, PercentageSchema } = await import('@mrhammo/funcddd');
  assert.equal(percentage(0).ok, true);
  assert.equal(percentage(100).ok, true);
  for (const value of [-1, 101, 1.5]) assert.equal(percentage(value).ok, false);
  const invalid = percentage(101);
  if (!invalid.ok) assert.ok(Array.isArray(invalid.error.issues));
  assert.equal(PercentageSchema.safeParse(50).success, true);
});
