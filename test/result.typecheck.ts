import { Result } from '../src/index.js';
import type { Result as ResultType } from '../src/index.js';

const makeResult = (valid: boolean): ResultType<number, string> =>
  valid ? Result.ok(1) : Result.error('failure');

const success = makeResult(Math.random() > 0.5);
const immediate: number = Result.ok(1).value;
const literal: 'failure' = Result.error('failure').error;
const empty: void = Result.ok().value;
void [immediate, literal, empty];

if (success.ok) {
  const value: number = success.value;
  void value;
} else {
  const error: string = success.error;
  void error;
}

if (success.isOk()) {
  const value: number = success.value;
  void value;
}

if (success.isError()) {
  const error: string = success.error;
  void error;
}

const flat = Result.ok(1).map(() => Result.error('mapped failure'));
const flatResult: ResultType<never, 'mapped failure'> = flat;

const mappedUnion: ResultType<number, string> = success.map(
  (value) => value + 1,
);

const objectTransform = Result.ok(1).map((value) => ({ doubled: value * 2 }));
const objectTransformType: ResultType<unknown, unknown> = objectTransform;
void objectTransformType;

const ordinary = Result.ok(1).map(() => ({ ok: true, payload: 42 }));
const unknownMapped: ResultType<unknown, unknown> = ordinary;

if (unknownMapped.ok) {
  if (typeof unknownMapped.value === 'object' && unknownMapped.value !== null) {
    const payload: unknown = unknownMapped.value;
    void payload;
  }
}

// Plain object transforms remain conservative when their shape can be mistaken
// for structural Result; narrow with predicates before reading a payload.
const broadObject: object = { value: 42 };
const broadMapped = Result.ok(1).map(() => broadObject);
// @ts-expect-error Broad object returns may conceal a structural Result.
const broadSuccess: true = broadMapped.ok;
const voidTransform: void = undefined;
const voidMapped = Result.ok(1).map(() => voidTransform);
// @ts-expect-error void transforms retain the possible failure branch.
const voidSuccess: true = voidMapped.ok;
void [broadSuccess, voidSuccess];

const hidden: ResultType<unknown, unknown> = Result.ok(1).map((): unknown =>
  Result.error('hidden'),
);

const hiddenObject: ResultType<unknown, unknown> = Result.ok(1).map(
  (): object => Result.error('hidden'),
);

const returnsVoid: () => void = () => Result.error('hidden');
const hiddenVoid = Result.ok(1).map(returnsVoid);
// @ts-expect-error A void callback may hide a Result.
const guaranteedSuccess: true = hiddenVoid.ok;

void [
  flatResult,
  mappedUnion,
  unknownMapped,
  hidden,
  hiddenObject,
  guaranteedSuccess,
];

const failed = Result.error('failure');
const mapped = failed.map((value: never) => String(value));

if (mapped.ok === false) {
  const error: string = mapped.error;
  void error;
}
