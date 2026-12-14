import { createAggregateRoot, createId, type Id } from '../src/index.js';
import { z } from 'zod/mini';

export type OrderId = Id<'Order'>;
export type OrderState = 'draft' | 'submitted' | 'cancelled';
declare const orderBrand: unique symbol;
type OrderBrand = { readonly [orderBrand]: true };
export type Order = ReturnType<typeof createAggregateRoot<OrderId, Props>> &
  OrderBrand;
type RawOrder = ReturnType<typeof createAggregateRoot<OrderId, Props>>;
// @ts-expect-error Raw aggregate roots are intentionally not valid domain Orders.
const rawIsNotOrder: Order = {} as RawOrder;
void rawIsNotOrder;

const schema = z.object({
  id: z.string().check(z.minLength(1)),
  state: z.enum(['draft', 'submitted', 'cancelled']),
  total: z.number().check(z.nonnegative()),
  paid: z.boolean(),
});

type Props = { state: OrderState; total: number; paid: boolean };

const opaque = (id: OrderId, props: Props): Order =>
  createAggregateRoot(id, props) as Order;

function parse(input: unknown) {
  const value = schema.parse(input);

  if (value.paid && (value.state !== 'submitted' || value.total <= 0)) {
    throw new Error('paid order must be submitted with positive total');
  }

  return opaque(createId<'Order'>(value.id), {
    state: value.state,
    total: value.total,
    paid: value.paid,
  });
}

export function createOrder(input: unknown) {
  return parse(input);
}

export function rehydrateOrder(input: unknown) {
  return parse(input);
}

export function transitionOrder(order: Order, next: OrderState): Order {
  const id = order.id;
  const { state, total, paid } = order.props;
  const snapshot = schema.parse({ id, state, total, paid });

  if (
    snapshot.paid &&
    (snapshot.state !== 'submitted' || snapshot.total <= 0)
  ) {
    throw new Error('paid order must be submitted with positive total');
  }

  if (
    snapshot.state !== 'draft' ||
    !['submitted', 'cancelled'].includes(next)
  ) {
    throw new Error(`illegal transition: ${snapshot.state} -> ${next}`);
  }

  return parse({ ...snapshot, state: next });
}
