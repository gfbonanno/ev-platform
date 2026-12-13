import { Module } from '@nestjs/common';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CLOCK, Clock, SystemClock } from '../../shared/clock.js';
import { CreateContactRequestUseCase } from './application/create-contact-request.use-case.js';
import { CONTACT_REQUEST_REPOSITORY } from './contact.tokens.js';
import { ContactRequestRepository } from './domain/contact-request.repository.js';
import { ContactRequestOrmEntity } from './infrastructure/contact-request.orm-entity.js';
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
      provide: CreateContactRequestUseCase,
      inject: [CONTACT_REQUEST_REPOSITORY, CLOCK],
      useFactory: (repository: ContactRequestRepository, clock: Clock) =>
        new CreateContactRequestUseCase(repository, clock),
    },
  ],
})
export class ContactModule {}
