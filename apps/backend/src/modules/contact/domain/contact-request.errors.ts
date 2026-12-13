export class ContactConsentRequiredError extends Error {
  constructor() {
    super('The visitor must give consent before we store a contact request.');
    this.name = 'ContactConsentRequiredError';
  }
}
