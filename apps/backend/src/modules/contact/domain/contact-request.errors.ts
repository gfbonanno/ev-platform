import type { ContactField } from './contact-request.js';

/** The visitor sent fields that are missing or not valid. */
export class InvalidContactRequestError extends Error {
  constructor(readonly fields: readonly ContactField[]) {
    super(`Invalid contact request: ${fields.join(', ')}`);
    this.name = 'InvalidContactRequestError';
  }
}
