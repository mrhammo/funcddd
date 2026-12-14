import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEntity, createId } from '../dist/index.js';

test('createEntity preserves own enumerable __proto__ data without changing prototype', () => {
  const props = JSON.parse('{"__proto__":{"polluted":true},"name":"Ada"}');
  const entity = createEntity(createId('proto-data'), props);
  assert.equal(Object.hasOwn(entity.props, '__proto__'), true);
  assert.deepEqual(entity.props.__proto__, { polluted: true });
  assert.equal(Object.getPrototypeOf(entity.props), Object.prototype);
});

test('createEntity copies and shallow-freezes entity state', () => {
  const source = { name: 'Ada', nested: { active: true } };
  const entity = createEntity(createId('member-1'), source);
  assert.equal(entity.id, 'member-1');
  assert.deepEqual(entity.props, source);
  assert.notEqual(entity.props, source);
  assert.equal(Object.isFrozen(entity), true);
  assert.equal(Object.isFrozen(entity.props), true);
  assert.equal(Object.isFrozen(entity.props.nested), false);
  source.name = 'Grace';
  assert.equal(entity.props.name, 'Ada');
});

test('rejects own nonenumerable string/symbol data and accessors without invoking getters', () => {
  let reads = 0;
  const symbol = Symbol('hidden');
  for (const descriptor of [
    ['hidden', { value: 1, enumerable: false }],
    [symbol, { value: 1, enumerable: false }],
    ['getter', { get() { reads++; return 1; } }],
    [symbol, { set(value) {} }],
  ]) {
    const props = {};
    Object.defineProperty(props, descriptor[0], descriptor[1]);
    assert.throws(() => createEntity(createId('member-1'), props), TypeError);
  }
  assert.equal(reads, 0);
});

test('accepts enumerable string and symbol data and frozen copies', () => {
  const symbol = Symbol('visible');
  const props = Object.freeze({ name: 'Ada', [symbol]: 7 });
  const entity = createEntity(createId('member-1'), props);
  assert.equal(entity.props.name, 'Ada');
  assert.equal(entity.props[symbol], 7);
  assert.notEqual(entity.props, props);
  assert.equal(Object.isFrozen(entity.props), true);
});

test('accepts null-prototype property bags', () => {
  const props = Object.assign(Object.create(null), { name: 'Ada' });
  const entity = createEntity(createId('member-1'), props);
  assert.equal(entity.props.name, 'Ada');
  assert.equal(Object.getPrototypeOf(entity.props), Object.prototype);
});

test('rejects non-plain property bags without invoking enumerable getters', async () => {
  const vm = await import('node:vm');
  class Custom { value = 1; }
  let invoked = 0;
  const getterBag = Object.create({});
  Object.defineProperty(getterBag, 'value', { enumerable: true, get() { invoked++; return 1; } });
  const foreign = vm.runInNewContext('({ value: 1 })');
  const invalid = [[], new Date(), function named() {}, new Custom(), getterBag, foreign];
  for (const props of invalid) assert.throws(() => createEntity(createId('member-1'), props), TypeError);
  assert.equal(invoked, 0);
});

test('rejects function and array bags regardless of prototype', () => {
  for (const prototype of [null, Object.prototype]) {
    const fn = function named() {};
    Object.setPrototypeOf(fn, prototype);
    assert.throws(() => createEntity(createId('member-1'), fn), TypeError);
    const array = [1];
    Object.setPrototypeOf(array, prototype);
    assert.throws(() => createEntity(createId('member-1'), array), TypeError);
  }
});

test('nested references remain caller-owned', () => {
  const nested = { active: true };
  const entity = createEntity(createId('member-1'), { nested });
  assert.equal(entity.props.nested, nested);
  nested.active = false;
  assert.equal(entity.props.nested.active, false);
});
