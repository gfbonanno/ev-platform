import { Clock } from '../../../shared/clock.js';
import {
  ContactRequest,
  NewContactRequest,
} from '../domain/contact-request.js';
import { ContactRequestRepository } from '../domain/contact-request.repository.js';

export interface CreateContactRequestResult {
  id: string;
}

/**
 * Stores a contact request from the form. Step 2 hooks the email in here,
 * after the request is saved.
 */
export class CreateContactRequestUseCase {
  constructor(
    private readonly repository: ContactRequestRepository,
    private readonly clock: Clock,
  ) {}

  async execute(input: NewContactRequest): Promise<CreateContactRequestResult> {
    const request = ContactRequest.create(input, {
      id: this.repository.nextId(),
      now: this.clock.now(),
    });

    await this.repository.save(request);

    return { id: request.id };
  }
}
