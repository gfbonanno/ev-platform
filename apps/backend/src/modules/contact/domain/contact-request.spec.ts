import {
  aNewContactRequest,
  FIXED_ID,
  FIXED_NOW,
} from '@test/fixtures/index.js';
import { ContactRequest } from './contact-request.js';
import { ContactConsentRequiredError } from './contact-request.errors.js';

describe('ContactRequest', () => {
  describe('create', () => {
    it('given a valid form, when a request is created, should hold the form data as a pending request', () => {
      const request = ContactRequest.create(aNewContactRequest(), {
        id: FIXED_ID,
        now: FIXED_NOW,
      });

      expect(request.id).toBe(FIXED_ID);
      expect(request.name).toBe('Jana Nováková');
      expect(request.email).toBe('jana.novakova@example.cz');
      expect(request.phone).toBe('+420 601 234 567');
      expect(request.message).toBe('I would like an offer for a home charger.');
      expect(request.status).toBe('pending');
      expect(request.createdAt).toEqual(FIXED_NOW);
    });

    it('given a form with consent, when a request is created, should record the consent time', () => {
      const request = ContactRequest.create(aNewContactRequest(), {
        id: FIXED_ID,
        now: FIXED_NOW,
      });

      expect(request.consentAt).toEqual(FIXED_NOW);
    });

    it('given a form without a phone, when a request is created, should store the phone as null', () => {
      const request = ContactRequest.create(
        aNewContactRequest({ phone: undefined }),
        { id: FIXED_ID, now: FIXED_NOW },
      );

      expect(request.phone).toBeNull();
    });

    it('given padded text and a mixed-case email, when a request is created, should trim the text and lowercase the email', () => {
      const request = ContactRequest.create(
        aNewContactRequest({
          name: '  Jana  ',
          email: ' Jana@Example.CZ ',
          message: ' Hello ',
          phone: '  ',
        }),
        { id: FIXED_ID, now: FIXED_NOW },
      );

      expect(request.name).toBe('Jana');
      expect(request.email).toBe('jana@example.cz');
      expect(request.message).toBe('Hello');
      expect(request.phone).toBeNull();
    });

    it('given a form without consent, when a request is created, should throw ContactConsentRequiredError', () => {
      expect(() =>
        ContactRequest.create(aNewContactRequest({ consent: false }), {
          id: FIXED_ID,
          now: FIXED_NOW,
        }),
      ).toThrow(ContactConsentRequiredError);
    });
  });
});
