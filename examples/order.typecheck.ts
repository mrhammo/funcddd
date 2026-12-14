import { createAggregateRoot, createId } from '../src/index.js';
import { transitionOrder } from './order.js';

const raw = createAggregateRoot(createId<'Order'>('order-1'), {
  state: 'draft' as const,
  total: 1,
  paid: false,
});

// @ts-expect-error Only a validated domain Order can be transitioned.
transitionOrder(raw, 'submitted');
