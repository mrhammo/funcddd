import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Result } from '../dist/result.js';
import { z } from 'zod/mini';
import { createAggregateRoot, createId } from '../dist/index.js';
import { createOrder, transitionOrder } from '../.example-build/examples/order.js';

const MemberInputSchema = z.object({
  id: z.string().check(z.minLength(1)),
  name: z.string().check(z.minLength(1)),
});

const createMember = (input) => {
  const parsed = MemberInputSchema.safeParse(input);
  return parsed.success
    ? Result.ok(
        createAggregateRoot(createId(parsed.data.id), {
          name: parsed.data.name,
        }),
      )
    : Result.error(parsed.error);
};

test('transitionOrder snapshots the ID and known props once, ignoring forged props.id', () => {
  const original = createOrder({ id: 'order-original', state: 'draft', total: 12, paid: false });
  const forged = { ...original, props: { ...original.props, id: 'order-forged' } };
  assert.equal(transitionOrder(forged, 'submitted').id, 'order-original');
  let reads = 0;
  const props = { total: 12, paid: false };
  Object.defineProperty(props, 'state', { enumerable: true, get() { return ++reads === 1 ? 'draft' : 'cancelled'; } });
  const changing = { ...original, props };
  assert.equal(transitionOrder(changing, 'submitted').props.state, 'submitted');
  assert.equal(reads, 1);
});

test('createAggregateRoot rejects getter-backed state without invoking getters', () => {
  let reads = 0;
  const props = Object.defineProperty({}, 'name', { enumerable: true, get() { reads++; return 'Ada'; } });
  assert.throws(() => createAggregateRoot(createId('getter-success'), props), TypeError);
  assert.equal(reads, 0);
});

test('createAggregateRoot copies and shallow-freezes readonly aggregate state', () => {
  const source = { name: 'Ada', profile: { active: true } };
  const aggregate = createAggregateRoot(createId('member-1'), source);

  assert.equal(aggregate.id, 'member-1');
  assert.deepEqual(aggregate.props, source);
  assert.notEqual(aggregate.props, source);
  assert.equal(Object.isFrozen(aggregate), true);
  assert.equal(Object.isFrozen(aggregate.props), true);
  assert.equal(Object.isFrozen(aggregate.props.profile), false);

  source.name = 'Grace';
  assert.equal(aggregate.props.name, 'Ada');
  source.profile.active = false;
  assert.equal(aggregate.props.profile.active, false, 'nested caller-owned objects remain mutable');
  assert.throws(() => {
    aggregate.props.name = 'Grace';
  }, TypeError);
  assert.throws(() => {
    aggregate.id = 'member-2';
  }, TypeError);
});

test('consumer can copy and freeze nested collections before construction', () => {
  const callerLines = [{ product: 'Book' }];
  const safeLines = Object.freeze(callerLines.map((line) => Object.freeze({ ...line })));
  const aggregate = createAggregateRoot(createId('nested-safe'), { lines: safeLines });

  callerLines[0].product = 'Changed';
  callerLines.push({ product: 'Pen' });
  assert.equal(aggregate.props.lines.length, 1);
  assert.equal(aggregate.props.lines[0].product, 'Book');
  assert.equal(Object.isFrozen(aggregate.props.lines), true);
  assert.equal(Object.isFrozen(aggregate.props.lines[0]), true);
});

test('createAggregateRoot rejects non-plain property bags', () => {
  const id = createId('member-rejected');
  for (const props of [new Date(), [], new Map(), () => {}]) {
    assert.throws(() => createAggregateRoot(id, props), TypeError);
  }
});

test('createAggregateRoot rejects arrays and functions regardless of prototype and rejects getters without invoking them', async () => {
  const id = createId('member-accepted');
  const vm = await import('node:vm');
  for (const prototype of [null, Object.prototype]) {
    const fn = function named() {};
    Object.setPrototypeOf(fn, prototype);
    assert.throws(() => createAggregateRoot(id, fn), TypeError);
    const array = [1];
    Object.setPrototypeOf(array, prototype);
    assert.throws(() => createAggregateRoot(id, array), TypeError);
  }
  const foreign = vm.runInNewContext('({ value: 1 })');
  assert.throws(() => createAggregateRoot(id, foreign), TypeError);
  let invoked = 0;
  const invalid = Object.create({});
  Object.defineProperty(invalid, 'value', { enumerable: true, get() { invoked++; return 1; } });
  assert.throws(() => createAggregateRoot(id, invalid), TypeError);
  assert.equal(invoked, 0);
});

test('createAggregateRoot rejects nonenumerable string/symbol data and accessors without invoking getters', () => {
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
    assert.throws(() => createAggregateRoot(createId('descriptor-test'), props), TypeError);
  }
  assert.equal(reads, 0);
});

test('createAggregateRoot preserves enumerable string and symbol data from frozen copies', () => {
  const symbol = Symbol('visible');
  const props = Object.freeze({ name: 'Ada', [symbol]: 7 });
  const aggregate = createAggregateRoot(createId('descriptor-test'), props);
  assert.equal(aggregate.props.name, 'Ada');
  assert.equal(aggregate.props[symbol], 7);
  assert.notEqual(aggregate.props, props);
  assert.equal(Object.isFrozen(aggregate.props), true);
});

test('createAggregateRoot preserves own enumerable __proto__ data without changing prototype', () => {
  const props = JSON.parse('{"__proto__":{"polluted":true},"name":"Ada"}');
  const aggregate = createAggregateRoot(createId('proto-data'), props);
  assert.equal(Object.hasOwn(aggregate.props, '__proto__'), true);
  assert.deepEqual(aggregate.props.__proto__, { polluted: true });
  assert.equal(Object.getPrototypeOf(aggregate.props), Object.prototype);
});

test('createAggregateRoot accepts plain and null-prototype property bags', () => {
  const id = createId('member-accepted');
  const plain = createAggregateRoot(id, { name: 'Ada' });
  const nullPrototype = Object.assign(Object.create(null), { name: 'Grace' });
  const accepted = createAggregateRoot(id, nullPrototype);
  assert.equal(plain.props.name, 'Ada');
  assert.equal(accepted.props.name, 'Grace');
  assert.equal(Object.getPrototypeOf(accepted.props), Object.prototype);
});

test('named aggregate factory validates and returns a Result', () => {
  const first = createMember({ id: 'member-1', name: 'Ada' });
  const second = createMember({ id: 'member-2', name: 'Grace' });
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  if (first.ok && second.ok) {
    assert.equal(first.value.props.name, 'Ada');
    assert.equal(first.value.id, 'member-1');
    assert.equal(second.value.id, 'member-2');
  }

  for (const invalidInput of [
    { id: 'member-1', name: '' },
    { id: '', name: 'Ada' },
    { name: 'Ada' },
  ]) {
    assert.equal(createMember(invalidInput).ok, false);
  }
});
