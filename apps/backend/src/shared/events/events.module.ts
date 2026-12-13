import { Global, Module } from '@nestjs/common';
import { EventEmitter2, EventEmitterModule } from '@nestjs/event-emitter';
import { DOMAIN_EVENT_PUBLISHER } from './domain-event.js';
import { EventEmitterDomainEventPublisher } from './event-emitter.domain-event-publisher.js';

/** Gives every module the DomainEventPublisher port. */
@Global()
@Module({
  imports: [EventEmitterModule.forRoot()],
  providers: [
    {
      provide: DOMAIN_EVENT_PUBLISHER,
      inject: [EventEmitter2],
      useFactory: (emitter: EventEmitter2) =>
        new EventEmitterDomainEventPublisher(emitter),
    },
  ],
  exports: [DOMAIN_EVENT_PUBLISHER],
})
export class EventsModule {}
