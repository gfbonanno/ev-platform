import { EventEmitterDomainEventPublisher } from './event-emitter.domain-event-publisher.js';

describe('EventEmitterDomainEventPublisher', () => {
  it('given a domain event, when it is published, should emit it under its name', () => {
    const emit = vi.fn(() => true);
    const event = { name: 'contact-request.created', contactRequestId: 'id' };

    new EventEmitterDomainEventPublisher({ emit }).publish(event);

    expect(emit).toHaveBeenCalledWith('contact-request.created', event);
  });
});
