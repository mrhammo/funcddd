import {
  createId,
  createUUID,
  idSchema,
  type Id,
  type UUID,
} from '../src/index.js';

const user: Id<'User'> = createId<'User'>('u1');
const order: Id<'Order'> = createId<'Order'>('o1');
const stringValue: string = user;
const schemaUser: Id<'User'> = idSchema<'User'>().parse('user-123');
void schemaUser;
void stringValue;
// @ts-expect-error different domain IDs are not interchangeable
const invalidUser: Id<'User'> = order;
void invalidUser;

const uuidResult = createUUID('123e4567-e89b-12d3-a456-426614174000');

if (uuidResult.ok) {
  const uuid: UUID = uuidResult.value;
  void uuid;
  const plainString: string = uuidResult.value;
  void plainString;
  // @ts-expect-error a plain string is not a UUID
  const invalidUUID: UUID = plainString;
  void invalidUUID;
}
