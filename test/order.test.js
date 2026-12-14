import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, rehydrateOrder, transitionOrder } from '../.example-build/examples/order.js';
test('order validates, transitions, and rehydrates snapshots', () => {
 const draft = createOrder({id:'o1', state:'draft', total:12, paid:false});
 assert.equal(transitionOrder(draft,'submitted').props.state,'submitted');
 assert.deepEqual(rehydrateOrder({id:'o1',state:'draft',total:12,paid:false}), draft);
 assert.throws(()=>createOrder({id:'',state:'draft',total:0,paid:false}));
 assert.throws(()=>transitionOrder(draft,'draft'));
});
