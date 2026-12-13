import type { EventEmitter2 } from '@nestjs/event-emitter';
import type { DomainEvent, DomainEventPublisher } from './domain-event.js';

/**
 * Publishes domain events in the same process through @nestjs/event-emitter.
 * Listeners register with `@OnEvent(name, { async: true })`, so they run
 * after the current request returns.
 */
export class EventEmitterDomainEventPublisher implements DomainEventPublisher {
  constructor(private readonly emitter: Pick<EventEmitter2, 'emit'>) {}

  publish(event: DomainEvent): void {
    this.emitter.emit(event.name, event);
  }
}
