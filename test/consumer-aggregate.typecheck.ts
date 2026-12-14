import { z } from 'zod/mini';
import { createAggregateRoot } from '../src/aggregate-root.js';
import type { Id } from '../src/index.js';

const schema = z.object({
  id: z.string(),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  publishedAt: z.optional(z.number()),
});

void schema;
const privateKey: unique symbol = Symbol();
type Article = Readonly<{
  [privateKey]: true;
  id: Id<'Article'>;
  props: z.infer<typeof schema>;
}>;

const construct = (id: Id<'Article'>, props: z.infer<typeof schema>): Article =>
  Object.freeze({
    [privateKey]: true,
    id,
    props: createAggregateRoot(id, props).props,
  });

void construct;

// Explicit undefined must not satisfy an impossible optional-never state.
type Onboarding = { status: 'ONBOARDING'; updatedAt?: never };
// @ts-expect-error exactOptionalPropertyTypes forbids explicit undefined here
const impossible: Onboarding = { status: 'ONBOARDING', updatedAt: undefined };
void impossible;
