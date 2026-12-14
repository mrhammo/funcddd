import { createEntity, createId, type Entity } from '../src/index.js';

const id = createId<'Member'>('member-1');
const entity = createEntity(id, { name: 'Ada' });
const typed: Entity<typeof id, { name: string }> = entity;
void typed;

function forwardEntity<P extends object>(props: P) {
  return createEntity(id, props);
}

void forwardEntity({ name: 'Ada' });
entity.id satisfies typeof id;

const forwardedEntity = createEntity<typeof id, { name: string }>(id, {
  name: 'Ada',
});

const entityInterface: Entity<typeof id, { name: string }> = forwardedEntity;
void entityInterface;
// @ts-expect-error entity IDs must be branded strings
createEntity('member-1', { name: 'Ada' });
// @ts-expect-error ID is readonly
entity.id = id;
// @ts-expect-error props record is readonly
entity.props = { name: 'Grace' };
// @ts-expect-error properties are readonly
entity.props.name = 'Grace';
