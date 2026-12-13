import { Clock } from '../../../shared/clock.js';
import type { DomainEventPublisher } from '../../../shared/events/domain-event.js';
import { ContactRequestCreatedEvent } from '../domain/contact-request-created.event.js';
import {
  ContactRequest,
  NewContactRequest,
} from '../domain/contact-request.js';
import { ContactRequestRepository } from '../domain/contact-request.repository.js';

export interface CreateContactRequestResult {
  id: string;
}

/**
 * Stores a contact request from the form, then publishes
 * ContactRequestCreatedEvent. The team email is sent from that event, after
 * this use case returns, so the visitor never waits for SMTP.
 */
export class CreateContactRequestUseCase {
  constructor(
    private readonly repository: ContactRequestRepository,
    private readonly clock: Clock,
    private readonly events: DomainEventPublisher,
  ) {}

  async execute(input: NewContactRequest): Promise<CreateContactRequestResult> {
    const request = ContactRequest.create(input, {
      id: this.repository.nextId(),
      now: this.clock.now(),
    });

    await this.repository.save(request);
    this.events.publish(new ContactRequestCreatedEvent(request.id));

    return { id: request.id };
  }
}
