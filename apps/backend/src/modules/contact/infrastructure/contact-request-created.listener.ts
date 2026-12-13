import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { SendContactRequestEmailUseCase } from '../application/send-contact-request-email.use-case.js';
import { ContactRequestCreatedEvent } from '../domain/contact-request-created.event.js';

/**
 * Sends the team email when a contact request is stored. `async: true` runs
 * it after the HTTP response. If the process stops first, the row stays
 * `pending`.
 */
@Injectable()
export class ContactRequestCreatedListener {
  private readonly logger = new Logger(ContactRequestCreatedListener.name);

  constructor(
    @Inject(SendContactRequestEmailUseCase)
    private readonly sendEmail: SendContactRequestEmailUseCase,
  ) {}

  @OnEvent(ContactRequestCreatedEvent.eventName, { async: true })
  async handle(event: ContactRequestCreatedEvent): Promise<void> {
    const id = event.contactRequestId;
    try {
      const result = await this.sendEmail.execute(id);
      if (result.outcome === 'failed') {
        this.logger.warn(
          `Team email for contact request ${id} failed: ${result.error}`,
        );
      } else if (result.outcome === 'not-found') {
        this.logger.warn(`Contact request ${id} not found for the team email.`);
      }
    } catch (error) {
      // For example, the database is down. The row stays as it was.
      this.logger.error(
        `Team email for contact request ${id} could not be recorded.`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
