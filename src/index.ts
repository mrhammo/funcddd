export * from './result.js';
export * from './aggregate-root.js';
export * from './entity.js';
export * from './values/country.js';
export * from './values/language.js';
export * from './values/date.js';
export * from './values/email.js';
export * from './values/id.js';
export * from './values/money.js';
export * from './values/number.js';
export * from './values/pattern.js';
export * from './values/string.js';
export * from './values/url.js';

export function identity<T>(value: T): T {
  return value;
}
