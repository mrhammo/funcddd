import {
  createAggregateRoot,
  createId,
  type AggregateRoot,
  type Id,
  type UnixMs,
} from '../src/index.js';

const memberId = createId<'Member'>('member-1');
const member = createAggregateRoot(memberId, { name: 'Ada' });
const typed: AggregateRoot<Id<'Member'>, { name: string }> = member;

const forwardedRoot = createAggregateRoot<Id<'Member'>, { name: string }>(
  memberId,
  { name: 'Ada' },
);

const rootInterface: AggregateRoot<
  Id<'Member'>,
  { name: string }
> = forwardedRoot;

void rootInterface;

// @ts-expect-error Aggregate IDs must be branded string value objects.
createAggregateRoot('member-1', { name: 'Ada' });
// @ts-expect-error Aggregate properties are readonly.
member.props.name = 'Grace';
// @ts-expect-error Aggregate identity is readonly.
member.id = createId<'Member'>('member-2');

void typed;

function forwardRoot<P extends object>(props: P) {
  return createAggregateRoot(memberId, props);
}

void forwardRoot({ name: 'Ada' });

// Consumer-owned state union keeps domain invariants at the factory boundary.
type UserProps =
  | {
      status: 'ONBOARDING';
      createdAt: UnixMs;
      updatedAt?: never;
    }
  | {
      status: 'APPROVED';
      createdAt: UnixMs;
      updatedAt: UnixMs;
    };

const userId = createId<'User'>('user-1');
const createUser = (props: UserProps) => createAggregateRoot(userId, props);
const createdAt = 1 as UnixMs;
const updatedAt = 2 as UnixMs;
const onboarding = createUser({ status: 'ONBOARDING', createdAt });
const approved = createUser({ status: 'APPROVED', createdAt, updatedAt });

// @ts-expect-error ONBOARDING requires createdAt.
createUser({ status: 'ONBOARDING' });
// @ts-expect-error APPROVED requires createdAt.
createUser({ status: 'APPROVED', updatedAt });

// @ts-expect-error ONBOARDING cannot have updatedAt.
createUser({ status: 'ONBOARDING', createdAt, updatedAt });
// @ts-expect-error APPROVED requires updatedAt.
createUser({ status: 'APPROVED', createdAt });
// @ts-expect-error Unknown status is invalid.
createUser({ status: 'PENDING', createdAt });

if (onboarding.props.status === 'ONBOARDING') {
  onboarding.props.createdAt satisfies UnixMs;
  onboarding.props.updatedAt satisfies undefined;
}

const user = createUser({ status: 'ONBOARDING', createdAt });
void approved;

if (user.props.status === 'ONBOARDING') {
  user.props.createdAt satisfies UnixMs;
  user.props.updatedAt satisfies undefined;
} else if (user.props.status === 'APPROVED') {
  user.props.createdAt satisfies UnixMs;
  user.props.updatedAt satisfies UnixMs;
} else {
  user.props satisfies never;
}
