import type { Mock } from 'vitest';
import type {
  DomainEvent,
  DomainEventPublisher,
} from '../../src/shared/events/domain-event.js';

export interface DomainEventPublisherMock extends DomainEventPublisher {
  publish: Mock<(event: DomainEvent) => void>;
}

/** A publisher that records events and runs no listeners. */
export function aDomainEventPublisherMock(): DomainEventPublisherMock {
  return { publish: vi.fn((_event: DomainEvent) => undefined) };
}
