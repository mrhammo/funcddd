import {
  positiveNumber,
  negativeNumber,
  constrainedNumber,
  decimalValue,
  decimalValueSchema,
  PositiveNumberSchema,
  NegativeNumberSchema,
  constrainedNumberSchema,
  type PositiveNumber,
  type NegativeNumber,
  type ConstrainedNumber,
  type DecimalValue,
} from '../src/index.js';

const decimalSchemaValue: DecimalValue<0, 10, 2> = decimalValueSchema({
  min: 0,
  max: 10,
  precision: 2,
}).parse(1.25);

const decimalResult = decimalValue(1.25, { min: 0, max: 10, precision: 2 });

if (decimalResult.ok) {
  const brandedDecimal: DecimalValue<0, 10, 2> = decimalResult.value;
  void brandedDecimal;
}

const p: PositiveNumber = PositiveNumberSchema.parse(1);
const n: NegativeNumber = NegativeNumberSchema.parse(-1);

const c: ConstrainedNumber<2, 4> = constrainedNumberSchema({
  min: 2,
  max: 4,
}).parse(3);

const factoryResult = constrainedNumber(3, { min: 2, max: 4 });

if (factoryResult.ok) {
  const factoryValue: ConstrainedNumber<2, 4> = factoryResult.value;
  void factoryValue;
}

function genericDecimalSchema<
  Min extends number,
  Max extends number,
  Precision extends number,
>(bounds: { min: Min; max: Max; precision: Precision }) {
  const genericValue: DecimalValue<Min, Max, Precision> =
    decimalValueSchema(bounds).parse(1);

  return genericValue;
}

// @ts-expect-error decimals with different constraints are distinct branded types
const mismatchedDecimal: DecimalValue<0, 10, 3> = decimalSchemaValue;
void mismatchedDecimal;

void [
  p,
  n,
  c,
  decimalSchemaValue,
  genericDecimalSchema,
  positiveNumber(1),
  negativeNumber(-1),
  factoryResult,
];

// @ts-expect-error unvalidated numbers are not branded
const bad: PositiveNumber = 1;
void bad;
import { percentage, PercentageSchema, type Percentage } from '../src/index.js';
const percentageValue: Percentage = PercentageSchema.parse(50);
const percentageResult = percentage(100);

if (percentageResult.ok) {
  const typedPercentage: Percentage = percentageResult.value;
  void typedPercentage;
}

// @ts-expect-error raw numbers are not branded percentages
const rawPercentage: Percentage = 50;
void [percentageValue, rawPercentage];
