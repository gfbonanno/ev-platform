import type { DomainEvent } from '../../../shared/events/domain-event.js';

/** A visitor's contact request is stored. */
export class ContactRequestCreatedEvent implements DomainEvent {
  static readonly eventName = 'contact-request.created';

  readonly name = ContactRequestCreatedEvent.eventName;

  constructor(readonly contactRequestId: string) {}
}
