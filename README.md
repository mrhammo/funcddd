# @mrhammo/funcddd

## Introduction

`funcddd` is a lightweight TypeScript library for a functional approach to domain-driven design (DDD). It provides building blocks for aggregate roots, entities, and validated value objects without requiring classes, inheritance, or a framework.

Use it to express domain concepts with branded types and immutable records, validate values at application boundaries, and implement business rules as functions.

**You own the domain rules.** The generic constructors do not validate aggregate invariants, authenticate data, enforce uniqueness, or provide persistence. Keep domain factories and operations in a module that controls how your aggregates are created and changed.

## Installation

```sh
pnpm add @mrhammo/funcddd
# or
pnpm add @mrhammo/funcddd
```

## Usage

The following small ordering domain uses a value object for the product name, an entity for an order line, and an aggregate root for the order. A valid order cannot contain two lines with the same ID.

```ts
import {
  createAggregateRoot,
  createEntity,
  createId,
  string255,
} from '@mrhammo/funcddd';
import type { AggregateRoot, Entity, Id, String255 } from '@mrhammo/funcddd';

type OrderLine = Entity<Id<'OrderLine'>, { product: String255 }>;
type Order = AggregateRoot<Id<'Order'>, { lines: readonly OrderLine[] }>;

const createOrder = (id: Id<'Order'>): Order =>
  createAggregateRoot(id, { lines: Object.freeze([] as OrderLine[]) });

const addLine = (
  order: Order,
  id: Id<'OrderLine'>,
  product: String255,
): Order => {
  if (order.props.lines.some((line) => line.id === id)) {
    throw new Error('Order line ID must be unique within the order');
  }

  const line = createEntity(id, { product });
  return createAggregateRoot(order.id, {
    lines: Object.freeze([...order.props.lines, line]),
  });
};

const product = string255('  Notebook  ');
if (!product.ok) {
  throw product.error; // Zod validation issues
}

const order = createOrder(createId<'Order'>('order-1'));
const updated = addLine(order, createId<'OrderLine'>('line-1'), product.value);
// order remains empty; updated contains one line named "Notebook".
```

This example starts with a trusted empty order and adds each line through an invariant-checking operation. In an application, validate incoming data **and rehydrated records** before constructing domain values; use the same invariant checks for both. A real application also needs a repository or other persistence boundary of its own.

### Aggregate roots

An aggregate is a consistency boundary: its root is the entry point through which operations preserve the rules for the whole aggregate. In the example above, `Order` is the root and `addLine` enforces unique line IDs. The type `AggregateRoot<Id, Props>` describes a readonly record, while `createAggregateRoot(id, props)` constructs it. Neither knows the rules for your particular domain.

Use a discriminated union to encode valid states and functions to enforce transitions:

```ts
import { createAggregateRoot, createId } from '@mrhammo/funcddd';
import type { AggregateRoot, Id } from '@mrhammo/funcddd';

type Draft = AggregateRoot<
  Id<'Document'>,
  { status: 'DRAFT'; publishedAt?: never }
>;
type Published = AggregateRoot<
  Id<'Document'>,
  { status: 'PUBLISHED'; publishedAt: number }
>;
type Document = Draft | Published;

const createDraft = (id: Id<'Document'>): Draft =>
  createAggregateRoot(id, { status: 'DRAFT' as const });

const publish = (draft: Draft, publishedAt: number): Published => {
  if (draft.props.status !== 'DRAFT' || !Number.isFinite(publishedAt)) {
    throw new Error('Invalid publication');
  }
  return createAggregateRoot(draft.id, {
    status: 'PUBLISHED' as const,
    publishedAt,
  });
};

const draft = createDraft(createId<'Document'>('doc-1'));
const document: Document = publish(draft, Date.now());
```

Enable `exactOptionalPropertyTypes` in your own TypeScript configuration for `publishedAt?: never` to reject an explicitly supplied `undefined`. Types are erased at runtime: validate untrusted data, cross-field rules, and legal state transitions in your domain factory and when rehydrating from storage. For stronger compile-time boundaries, keep a domain-specific opaque type and its constructors private to the domain module; neither opacity nor a type assertion validates data at runtime.

Both `createAggregateRoot` and `createEntity` accept plain property records with `Object.prototype` or a null prototype. They reject arrays, functions, dates, class instances, and objects from another realm. Their TypeScript signatures cannot reliably distinguish every class instance from a plain record; the runtime guard enforces the restriction. Property descriptors must be ordinary enumerable data properties: non-enumerable properties and getters/setters are rejected, and accessors are never invoked during validation. JavaScript proxies can trap reflection operations, so do not pass untrusted proxies; their behavior cannot be made side-effect-free or reliably identified.

The standalone ordering example is in the [source repository](https://github.com/mrhammo/funcddd/blob/main/examples/order.ts); it is not included in the published package. From the repository root, build it with `pnpm build:example` and run `node .example-build/examples/example.js`.

The resulting record and its copied property bag are **shallow-frozen**. Nested values remain caller-owned. Copy and freeze collections and any mutable elements before storing them; do not assume the constructors recursively protect nested data. The inline ordering example freezes its array and creates each line itself, so it does not retain a caller-owned mutable line.

### Entities

An entity is identified by its ID even as its properties change. An entity may live inside an aggregate; the aggregate root's operations should control changes that affect aggregate-wide invariants. `createEntity` returns a readonly record, just like the aggregate constructor:

```ts
import { createEntity, createId, string255 } from '@mrhammo/funcddd';
import type { Entity, Id, String255 } from '@mrhammo/funcddd';

type Member = Entity<Id<'Member'>, { name: String255 }>;

const name = string255('Ada');
if (name.ok) {
  const member: Member = createEntity(createId<'Member'>('member-1'), {
    name: name.value,
  });
  // To change an entity, validate the new value and construct a new record.
}
```

IDs are branded by domain: `Id<'Member'>` and `Id<'Order'>` are different TypeScript types. `createId` brands a string; it does **not** check format or uniqueness. Validate those requirements separately. `createUUID` validates canonical hyphenated hexadecimal UUID text, but does not establish uniqueness or check version/variant bits.

### Value objects

A value object represents a value defined by its contents rather than its identity. Prefer small, validated, immutable values such as an email address, a currency amount, or a constrained name to passing unchecked primitives throughout the domain.

Factories return a synchronous `Result`. Check `ok` before using the value; on failure, `error` contains Zod validation issues:

```ts
import { emailAddress, money, string255 } from '@mrhammo/funcddd';

const name = string255('  Ada  '); // trims and validates
if (name.ok) console.log(name.value);
else console.error(name.error.issues);

const email = emailAddress('ada@example.com');
const price = money({ amount: 12.34, currency: 'USD' });
if (email.ok && price.ok) console.log(email.value, price.value);
```

`Money` values are readonly and frozen. Number-based decimals use JavaScript floating-point numbers, not exact fixed-point arithmetic. Email validation checks syntax, not deliverability.

To define your own value object, compose a Zod Mini schema and brand its validated output. Install `zod` directly in your application if you import it:

```ts
import { z } from 'zod/mini';
import { Result } from '@mrhammo/funcddd';

const SkuSchema = z
  .string()
  .check(z.regex(/^[A-Z]{3}-\d{4}$/))
  .brand<'Sku'>();
type Sku = z.output<typeof SkuSchema>;

const sku = (input: unknown) => {
  const parsed = SkuSchema.safeParse(input);
  return parsed.success ? Result.ok(parsed.data) : Result.error(parsed.error);
};

const result = sku('ABC-1234');
if (result.ok) {
  const productSku: Sku = result.value;
}
```

The package also exports schemas for use at validation boundaries, including `String255Schema`, `EmailAddressSchema`, and `UUIDSchema`. Other built-in values cover constrained strings and numbers, percentages, HTTP(S) URLs, Unix-millisecond instants, country codes, and language tags. Country codes use the maintained `i18n-iso-countries` data, including `XK`; language tags use the subset supported by the runtime's `Intl.getCanonicalLocales`.

`Result` provides `ok`, `value`, `error`, `isOk()`, `isError()`, and synchronous `map()`. Mapping a failure skips the callback; mapping a success implicitly flattens a returned Result. Result recognition is structural and trusts Result-shaped objects to honor the contract, so don't treat untrusted Result-shaped data as validated. Broad callback return types, including objects and `void`, can yield conservative result types; narrow the result and, where necessary, its payload before use.

## Runtime and publishing notes

This package is ESM-only. Preparation checks ran on Node 26, but consumer runtime compatibility has not been verified; no `engines` range is asserted. Run the static metadata test from `repository root` with `node --test test/package-metadata.test.js`; it does not build or pack the package.

For a future release, start from a clean checkout and run the following from the repository root:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
npm pack --dry-run
pnpm pack
```

Inspect the dry-run output, then install the resulting `.tgz` in an isolated consumer and test imports and TypeScript declarations on the Node versions you intend to support. After verifying that exact artifact and its version, authenticate with npm, satisfy any account-required 2FA, and confirm access to the `@mrhammo` scope. Publish the verified file with `npm publish ./mrhammo-funcddd-0.1.0.tgz --access public` (adjust the filename for later versions). None of the build, packaging, consumer compatibility, authentication, or scope permissions have been verified as part of this preparation.

### Automated releases

Pushes to `main` can trigger a GitHub Actions release after verification. Configure the npm package's trusted publisher for owner `mrhammo`, repository `funcddd`, workflow `release.yml`, and no environment. It must be allowed to publish directly, not only stage packages. If the package does not yet exist, complete npm's first-publication setup before relying on the workflow. The workflow requests GitHub OIDC credentials; npm generates provenance on a successful trusted publication when both the package and source repository are public. Do not set `NPM_TOKEN` for this workflow.

With no prior semantic-release tag, the first release defaults to `1.0.0`, irrespective of the manifest's current `0.1.0`; establish a valid baseline tag deliberately if a different starting point is required. The release job needs permission to push its version commit and tags to `main`, so branch protection may require configuration. GitHub events caused by `GITHUB_TOKEN` do not normally trigger further workflows. Release runs are queued up to GitHub's limit; failures or overflow need manual investigation. Live npm publication, registry signature checks, and GitHub permissions have not been verified. Do not publish manually alongside the workflow.
