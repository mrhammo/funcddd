import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { Result } from '@mrhammo/funcddd';



describe('Result', () => {
  it('constructs successes and errors including undefined and falsy values', () => {
    for (const value of [undefined, 0, false, '']) {
      const result = Result.ok(value);
      assert.equal(result.ok, true);
      assert.equal(result.value, value);
      assert.equal(result.isOk(), true);
      assert.equal(result.isError(), false);
    }
    for (const error of [undefined, 0, false, '']) {
      const result = Result.error(error);
      assert.equal(result.ok, false);
      assert.equal(result.error, error);
      assert.equal(result.map(() => 'unexpected').error, error);
      assert.equal(result.isError(), true);
      assert.equal(result.isOk(), false);
    }
  });
  it('maps successes, preserves failures without calling callback, propagates throws', () => {
    let calls = 0;
    assert.equal(Result.ok(2).map((x) => { calls++; return x + 1; }).value, 3);
    const nested = Result.ok(3).map((x) => Result.ok(x + 2));
    assert.equal(nested.value, 5);
    const copiedFailure = { ...Result.error('copied') };
    assert.equal(Result.ok(1).map(() => copiedFailure), copiedFailure);
    assert.equal(Result.ok(1).map(() => copiedFailure).ok, false);
    const callableFailure = Object.assign(() => 123, Result.error('callable'));
    assert.equal(Result.ok(1).map(() => callableFailure), callableFailure);
    assert.equal(copiedFailure.map(() => 123), copiedFailure);
    assert.equal(callableFailure.map(() => 123), callableFailure);
    const extraProperties = { ...Result.error('inner'), value: 'hidden extra' };
    assert.equal(Result.ok(1).map(() => extraProperties), extraProperties);
    const plain = { ok: true, value: 'data' };
    assert.equal(Result.ok(plain).map((x) => x).value, plain);
    assert.equal(calls, 1);
    assert.equal(Result.ok().value, undefined);
    const failure = Result.error('no');
    let called = false;
    assert.equal(failure.map(() => { called = true; }), failure);
    assert.equal(failure.map(() => { called = true; }).error, 'no');
    assert.equal(called, false);
    assert.throws(() => Result.ok(1).map(() => { throw new Error('boom'); }), /boom/);
  });
});

