import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CLOCK, Clock, SystemClock } from '../../shared/clock.js';
import {
  MAIL_TRANSPORTER,
  type MailTransporter,
} from '../../shared/mail/mail-transporter.js';
import {
  DOMAIN_EVENT_PUBLISHER,
  type DomainEventPublisher,
} from '../../shared/events/domain-event.js';
import { CreateContactRequestUseCase } from './application/create-contact-request.use-case.js';
import { SendContactRequestEmailUseCase } from './application/send-contact-request-email.use-case.js';
import {
  CONTACT_REQUEST_NOTIFIER,
  CONTACT_REQUEST_REPOSITORY,
} from './contact.tokens.js';
import type { ContactRequestNotifier } from './domain/contact-request.notifier.js';
import { ContactRequestRepository } from './domain/contact-request.repository.js';
import { ContactRequestCreatedListener } from './infrastructure/contact-request-created.listener.js';
import { ContactRequestOrmEntity } from './infrastructure/contact-request.orm-entity.js';
import { NodemailerContactRequestNotifier } from './infrastructure/nodemailer-contact-request.notifier.js';
import { TypeOrmContactRequestRepository } from './infrastructure/typeorm-contact-request.repository.js';
import { ContactRequestsController } from './presentation/contact-requests.controller.js';

/**
 * The contact domain: visitors send a contact form and we store it.
 * Only this file knows which adapter implements each port.
 */
@Module({
  imports: [TypeOrmModule.forFeature([ContactRequestOrmEntity])],
  controllers: [ContactRequestsController],
  providers: [
    { provide: CLOCK, useClass: SystemClock },
    {
      provide: CONTACT_REQUEST_REPOSITORY,
      inject: [getRepositoryToken(ContactRequestOrmEntity)],
      useFactory: (rows: Repository<ContactRequestOrmEntity>) =>
        new TypeOrmContactRequestRepository(rows),
    },
    {
      provide: CONTACT_REQUEST_NOTIFIER,
      inject: [MAIL_TRANSPORTER, ConfigService],
      // Fails at startup, not at the first email, when an address is missing.
      useFactory: (transporter: MailTransporter, config: ConfigService) =>
        new NodemailerContactRequestNotifier(transporter, {
          from: config.getOrThrow<string>('MAIL_FROM'),
          to: config.getOrThrow<string>('CONTACT_TEAM_EMAIL'),
        }),
    },
    {
      provide: CreateContactRequestUseCase,
      inject: [CONTACT_REQUEST_REPOSITORY, CLOCK, DOMAIN_EVENT_PUBLISHER],
      useFactory: (
        repository: ContactRequestRepository,
        clock: Clock,
        events: DomainEventPublisher,
      ) => new CreateContactRequestUseCase(repository, clock, events),
    },
    {
      provide: SendContactRequestEmailUseCase,
      inject: [CONTACT_REQUEST_REPOSITORY, CONTACT_REQUEST_NOTIFIER],
      useFactory: (
        repository: ContactRequestRepository,
        notifier: ContactRequestNotifier,
      ) => new SendContactRequestEmailUseCase(repository, notifier),
    },
    ContactRequestCreatedListener,
  ],
})
export class ContactModule {}
