import { test } from 'node:test';
import assert from 'node:assert/strict';
import { money, MoneySchema, createAggregateRoot } from '../dist/index.js';
test('money returns a branded result and structured validation errors', () => {
  const valid = money({ amount: 2.5, currency: 'USD' });
  assert.equal(valid.ok, true);
  if (valid.ok) assert.deepEqual(valid.value, { amount: 2.5, currency: 'USD' });
  const invalid = money({ amount: 1.234, currency: 'USD' });
  assert.equal(invalid.ok, false);
  if (!invalid.ok) assert.ok(Array.isArray(invalid.error.issues));
});

test('parsed money is immutable and isolated from its input', () => {
  const input = { amount: 2.5, currency: 'USD' };
  const direct = MoneySchema.parse(input);
  assert.deepEqual(input, { amount: 2.5, currency: 'USD' });
  const safe = MoneySchema.safeParse(input);
  assert.deepEqual(input, { amount: 2.5, currency: 'USD' });
  const factory = money(input);
  assert.deepEqual(input, { amount: 2.5, currency: 'USD' });
  assert.equal(safe.success, true);
  assert.equal(factory.ok, true);
  for (const value of [direct, safe.data, factory.value]) {
    assert.equal(Object.isFrozen(value), true);
    assert.throws(() => { value.amount = 8; }, TypeError);
    assert.throws(() => { value.currency = 'EUR'; }, TypeError);
    assert.deepEqual(value, { amount: 2.5, currency: 'USD' });
  }
  input.amount = 4;
  input.currency = 'EUR';
  assert.deepEqual(input, { amount: 4, currency: 'EUR' });
  assert.deepEqual(direct, { amount: 2.5, currency: 'USD' });
  const aggregate = createAggregateRoot('money-id', { price: direct });
  assert.equal(aggregate.props.price, direct);
  assert.throws(() => { aggregate.props.price.amount = 3; }, TypeError);
  assert.throws(() => { aggregate.props.price.currency = 'EUR'; }, TypeError);
  assert.deepEqual(aggregate.props.price, { amount: 2.5, currency: 'USD' });
  assert.deepEqual(direct, { amount: 2.5, currency: 'USD' });
});

test('money respects ISO currency minor units without rounding', () => {
  for (const [currency, amount] of [['USD', 1.23], ['JPY', 1], ['KWD', 1.234], ['CLF', 1.2345], ['XCG', 1.23], ['XAD', 1.23], ['ANG', 1], ['BGN', 1], ['CUC', 1]]) assert.equal(money({amount,currency}).isOk(), true);
  for (const [currency, amount] of [['USD', 1.234], ['JPY', 1.1], ['KWD', 1.2345], ['CLF', 1.23456], ['XCG', 1.234], ['XAD', 1.234], ['ZZZ', 1], ['UſD', 1]]) assert.equal(money({amount,currency}).isError(), true);
  assert.equal(MoneySchema.safeParse({amount: Number.MAX_VALUE, currency:'USD'}).success, false);
});
