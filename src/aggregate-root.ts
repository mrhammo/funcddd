import type { z } from 'zod';
import { copyPropertyBag } from './property-bag.js';

export type AggregateRoot<
  Id extends string & z.$brand,
  Props extends object,
> = Readonly<{
  id: Id;
  props: Readonly<Props>;
}>;

export function createAggregateRoot<
  Id extends string & z.$brand,
  Props extends object,
>(id: Id, props: Props): AggregateRoot<Id, Props> {
  return Object.freeze({ id, props: copyPropertyBag(props) });
}
