import { test } from 'node:test';
import assert from 'node:assert/strict';
import { z } from 'zod/mini';
import { createAggregateRoot } from '../dist/aggregate-root.js';
import { createId } from '../dist/values/id.js';

const Schema = z.object({
  id: z.string().check(z.minLength(1)),
  status: z.enum(['DRAFT', 'PUBLISHED']),
  title: z.string(),
  publishedAt: z.optional(z.number()),
}).check(z.refine((x) => (x.status === 'PUBLISHED') === (x.publishedAt !== undefined), { message: 'publication timestamp must match status' }));
const token = Symbol('private aggregate');
const construct = (id, props) => Object.freeze({ [token]: true, id, props: createAggregateRoot(id, props).props });
export const createArticle = (raw) => {
  const parsed = Schema.safeParse(raw);
  if (!parsed.success) throw parsed.error;
  const { id, ...props } = parsed.data;
  return construct(createId(id), props);
};
export const rehydrateArticle = createArticle;
export const publishArticle = (article, publishedAt) => {
  if (article[token] !== true || !Number.isFinite(publishedAt)) throw new Error('Invalid article transition');
  const parsed = Schema.safeParse({ ...article.props, id: article.id });
  if (!parsed.success || parsed.data.status !== 'DRAFT') throw new Error('Invalid article transition');
  return createArticle({ ...parsed.data, status: 'PUBLISHED', publishedAt });
};

test('consumer-owned opaque article validates create/rehydrate, invariant, transitions', () => {
  const id = createId('a');
  const draft = createArticle({ id, status: 'DRAFT', title: 'Hello' });
  assert.equal(draft.id, 'a');
  assert.throws(() => createArticle({ status: 'DRAFT', title: 'Hello' }));
  assert.throws(() => createArticle({ id: 12, status: 'DRAFT', title: 'Hello' }));
  assert.throws(() => createArticle({ id: '', status: 'DRAFT', title: 'Hello' }));
  assert.throws(() => createArticle({ id: 'a', status: 'PUBLISHED', title: 'Hello' }));
  assert.throws(() => publishArticle(draft, NaN));
  const forgedDraft = { ...draft, props: { ...draft.props, publishedAt: 10 } };
  assert.throws(() => publishArticle(forgedDraft, 11));
  const published = publishArticle(draft, 10);
  assert.equal(published.props.status, 'PUBLISHED');
  assert.equal(published.id, id);
  assert.equal(published.props.publishedAt, 10);
  assert.throws(() => publishArticle({ ...draft, props: { ...draft.props, status: 'PUBLISHED', publishedAt: 10 } }, 11));
  assert.equal(rehydrateArticle({ id: 'rehydrated', status: 'DRAFT', title: 'Saved' }).id, 'rehydrated');
  assert.throws(() => publishArticle(published, 11));
  assert.throws(() => rehydrateArticle({ id: 'a', status: 'DRAFT', title: 'x', publishedAt: 10 }));
  assert.throws(() => publishArticle({ id: 'a', props: { status: 'DRAFT', title: 'x' } }, 1));
  assert.throws(() => createArticle({ id: 'a', status: 'DRAFT', title: 'x', publishedAt: 10 }));
  let statusReads = 0;
  const stateful = { [token]: true, id: 'stateful', props: Object.defineProperty({ title: 'x', publishedAt: 10 }, 'status', { enumerable: true, get() { return ++statusReads === 1 ? 'PUBLISHED' : 'DRAFT'; } }) };
  assert.throws(() => publishArticle(stateful, 1));
});
