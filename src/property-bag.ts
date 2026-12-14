/** Snapshot a plain property bag without invoking accessors or losing own keys. */
export function copyPropertyBag<T extends object>(value: T): T {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError('Properties must be a plain object');
  }

  const prototype = Object.getPrototypeOf(value);

  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError('Properties must be a plain object');
  }

  const copy: Record<PropertyKey, unknown> = {};

  for (const key of Reflect.ownKeys(value)) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);

    if (!descriptor) {
      throw new TypeError('Unable to inspect property descriptor');
    }

    if (!descriptor.enumerable) {
      throw new TypeError('Properties must be enumerable');
    }

    if (!Object.hasOwn(descriptor, 'value')) {
      throw new TypeError('Properties must be data properties');
    }

    Object.defineProperty(copy, key, {
      value: descriptor.value,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }

  return Object.freeze(copy) as T;
}
