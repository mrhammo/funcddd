import { createOrder, rehydrateOrder, transitionOrder } from './order.js';

const order = createOrder({
  id: 'order-1',
  state: 'draft',
  total: 12,
  paid: false,
});

const restored = rehydrateOrder({ id: order.id, ...order.props });
const submitted = transitionOrder(restored, 'submitted');
console.log(submitted);
