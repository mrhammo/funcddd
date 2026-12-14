import { MoneySchema, money } from '../src/index.js';

const parsed = MoneySchema.parse({ amount: 1, currency: 'USD' });
const safeParsed = MoneySchema.safeParse({ amount: 1, currency: 'USD' });

if (safeParsed.success) {
  // @ts-expect-error safeParse data amount is readonly
  safeParsed.data.amount = 2;
  // @ts-expect-error safeParse data currency is readonly
  safeParsed.data.currency = 'EUR';
}

const result = money({ amount: 1, currency: 'USD' });

if (result.ok) {
  // @ts-expect-error Money amount is readonly
  result.value.amount = 2;
  // @ts-expect-error Money currency is readonly
  result.value.currency = 'EUR';
}

// @ts-expect-error parsed amount is readonly
parsed.amount = 2;
// @ts-expect-error parsed currency is readonly
parsed.currency = 'EUR';
