import test from 'node:test';
import assert from 'node:assert/strict';
import { createId } from '@mrhammo/funcddd';

test('createId returns the original string unchanged', () => {
  const value = 'user-123';
  assert.equal(createId(value), value);
});
