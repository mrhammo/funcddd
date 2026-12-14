export type MappedResult<U> =
  U extends Ok<infer Value>
    ? Ok<Value>
    : U extends ErrorResult<infer Error>
      ? ErrorResult<Error>
      : unknown extends U
        ? Result<unknown, unknown>
        : void extends U
          ? Result<unknown, unknown>
          : U extends object
            ? Result<unknown, unknown>
            : Ok<U>;

export interface Ok<Value> {
  readonly ok: true;
  readonly value: Value;
  readonly error?: never;
  isOk(): this is Ok<Value>;
  isError(): this is ErrorResult<never>;
  map<U>(fn: (value: Value) => U): MappedResult<U>;
}

export interface ErrorResult<Error> {
  readonly ok: false;
  readonly error: Error;
  readonly value?: never;
  isOk(): this is Ok<never>;
  isError(): this is ErrorResult<Error>;
  map<U>(
    this: Result<unknown, Error>,
    fn: (value: never) => U,
  ): ErrorResult<Error>;
}

export type Result<Value, Error> = Ok<Value> | ErrorResult<Error>;

// Structural implementations are trusted to honor the public Result contract.
const isResult = (value: unknown): value is Result<unknown, unknown> => {
  if (
    (typeof value !== 'object' && typeof value !== 'function') ||
    value === null
  ) {
    return false;
  }

  return (
    'ok' in value &&
    typeof value.ok === 'boolean' &&
    'isOk' in value &&
    typeof value.isOk === 'function' &&
    'isError' in value &&
    typeof value.isError === 'function' &&
    'map' in value &&
    typeof value.map === 'function' &&
    (value.ok ? 'value' in value : 'error' in value)
  );
};

function ok(): Ok<void>;
function ok<Value>(value: Value): Ok<Value>;

function ok<Value>(value?: Value): Ok<Value | undefined> {
  return {
    ok: true,
    value,
    isOk(this: Ok<Value | undefined>): this is Ok<Value | undefined> {
      return true;
    },
    isError(this: Ok<Value | undefined>): this is ErrorResult<never> {
      return false;
    },
    map<U>(fn: (value: Value | undefined) => U): MappedResult<U> {
      const mapped = fn(value);
      // SAFETY: the runtime structural check implements the conditional contract;
      // broad callback return types conservatively include either variant.
      return (isResult(mapped) ? mapped : ok(mapped)) as MappedResult<U>;
    },
  };
}

const error = <const Error>(failure: Error): ErrorResult<Error> => {
  const result: ErrorResult<Error> = {
    ok: false,
    error: failure,
    isOk(this: ErrorResult<Error>): this is Ok<never> {
      return false;
    },
    isError(this: ErrorResult<Error>): this is ErrorResult<Error> {
      return true;
    },
    map(this: ErrorResult<Error>) {
      return this;
    },
  };

  return result;
};

export const Result = { ok, error };
