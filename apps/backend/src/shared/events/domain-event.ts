/** Something that happened in a domain. Other code reacts to it. */
export interface DomainEvent {
  /** The event name, for example "contact-request.created". */
  readonly name: string;
}

/** Injection token for the DomainEventPublisher port. */
export const DOMAIN_EVENT_PUBLISHER = Symbol('DomainEventPublisher');

/**
 * Port: publishes domain events. Publishing never waits for the listeners
 * and never fails because of them.
 */
export interface DomainEventPublisher {
  publish(event: DomainEvent): void;
}
