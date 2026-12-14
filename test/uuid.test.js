import test from 'node:test';
import assert from 'node:assert/strict';
import { createUUID } from '@mrhammo/funcddd';

test('createUUID accepts canonical UUID text case-insensitively', () => {
  for (const value of ['123e4567-e89b-12d3-a456-426614174000', 'ABCDEFAB-CDEF-ABCD-EFAB-CDEFABCDEFAB']) {
    const result = createUUID(value);
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(result.value, value);
  }
});

test('createUUID rejects malformed UUID text', () => {
  for (const value of ['123e4567e89b-12d3-a456-426614174000', '123e4567-e89b-12d3-a456-42661417400', '123e4567-e89b-12d3-a456-42661417400g']) {
    const result = createUUID(value);
    assert.equal(result.ok, false);
    assert.ok(result.error);
  }
});

test('createUUID returns structured failure for non-string input', () => {
  const result = createUUID(123);
  assert.equal(result.ok, false);
  assert.ok(Array.isArray(result.error.issues));
});
