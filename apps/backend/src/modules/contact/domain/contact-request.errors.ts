import type { ContactField } from './contact-request.js';

/** The visitor sent fields that are missing or not valid. */
export class InvalidContactRequestError extends Error {
  constructor(readonly fields: readonly ContactField[]) {
    super(`Invalid contact request: ${fields.join(', ')}`);
    this.name = 'InvalidContactRequestError';
  }
}

/** The team email for this request is already sent. */
export class ContactRequestEmailAlreadySentError extends Error {
  constructor(readonly id: string) {
    super(`The team email for contact request ${id} is already sent.`);
    this.name = 'ContactRequestEmailAlreadySentError';
  }
}
