import { ConflictException } from '@nestjs/common';

import { setup, transition } from 'xstate';

import { ProductEvent, ProductStatus } from '../enums';

export const productLifecycleMachine = setup({
  types: { events: {} as { type: ProductEvent } },
}).createMachine({
  initial: ProductStatus.DRAFT,
  states: {
    [ProductStatus.DRAFT]: {
      on: {
        [ProductEvent.EDIT]: { target: ProductStatus.DRAFT },
        [ProductEvent.SUBMIT]: { target: ProductStatus.PENDING_REVIEW },
      },
    },
    [ProductStatus.ACTIVE]: {
      on: {
        [ProductEvent.EDIT]: { target: ProductStatus.DRAFT },
        [ProductEvent.SUSPEND]: { target: ProductStatus.SUSPENDED },
      },
    },
    [ProductStatus.INACTIVE]: {
      on: {
        [ProductEvent.EDIT]: { target: ProductStatus.DRAFT },
        [ProductEvent.SUSPEND]: { target: ProductStatus.SUSPENDED },
      },
    },
    [ProductStatus.PENDING_REVIEW]: {
      on: {
        [ProductEvent.CANCEL]: { target: ProductStatus.DRAFT },
        [ProductEvent.APPROVE]: { target: ProductStatus.ACTIVE },
        [ProductEvent.REJECT]: { target: ProductStatus.DRAFT },
      },
    },
    [ProductStatus.SUSPENDED]: {},
    [ProductStatus.HELD]: {},
    [ProductStatus.SOLD]: {},
  },
});

export function transitionProduct(
  status: ProductStatus,
  event: { type: ProductEvent },
  message = 'This action is not allowed in the current product state',
): ProductStatus {
  const snapshot = productLifecycleMachine.resolveState({ value: status });
  if (!snapshot.can(event)) throw new ConflictException(message);
  const [next] = transition(productLifecycleMachine, snapshot, event);
  return next.value as ProductStatus;
}
