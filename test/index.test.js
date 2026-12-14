import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { identity } from '@mrhammo/funcddd';

describe('public API', () => {
  it('returns each input unchanged', () => {
    const first = { value: 'funcddd' };
    const second = [1, 2, 3];
    assert.strictEqual(identity(first), first);
    assert.strictEqual(identity(second), second);
  });
});
