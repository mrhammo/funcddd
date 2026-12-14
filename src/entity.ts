import type { z } from 'zod';
import { copyPropertyBag } from './property-bag.js';

export type Entity<
  Id extends string & z.$brand,
  Props extends object,
> = Readonly<{
  id: Id;
  props: Readonly<Props>;
}>;

export function createEntity<
  Id extends string & z.$brand,
  Props extends object,
>(id: Id, props: Props): Entity<Id, Props> {
  return Object.freeze({ id, props: copyPropertyBag(props) });
}
