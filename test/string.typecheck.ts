import {
  createId,
  constrainedString,
  constrainedStringSchema,
  string50,
  type ConstrainedString,
  type Id,
} from '../src/index.js';

const schemaValue: ConstrainedString<1, 3> = constrainedStringSchema({
  minLength: 1,
  maxLength: 3,
}).parse('ok');

void schemaValue;
const stringResult = string50('x'.repeat(51));

if (!stringResult.ok) {
  void stringResult.error.issues;
}

const result = constrainedString('user', { minLength: 1, maxLength: 20 });

if (result.ok) {
  const branded: ConstrainedString<1, 20> = result.value;
  const id: Id<'user'> = createId<'user'>(branded);
  void id;
}

// @ts-expect-error unconstrained strings are not branded values
const invalid: ConstrainedString<1, 20> = 'unvalidated';
void invalid;
