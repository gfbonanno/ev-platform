import {
  aContactRequest,
  aNewContactRequest,
  FIXED_ID,
  FIXED_NOW,
} from '@test/fixtures/index.js';
import { ContactField, ContactRequest } from './contact-request.js';
import {
  ContactRequestEmailAlreadySentError,
  InvalidContactRequestError,
} from './contact-request.errors.js';

const context = { id: FIXED_ID, now: FIXED_NOW };

function invalidFieldsOf(fn: () => unknown): readonly ContactField[] {
  try {
    fn();
  } catch (error) {
    if (error instanceof InvalidContactRequestError) return error.fields;
    throw error;
  }
  return [];
}

describe('ContactRequest', () => {
  describe('create', () => {
    it('given a valid form, when a request is created, should hold the form data as a pending request', () => {
      const request = ContactRequest.create(aNewContactRequest(), context);

      expect(request.toProps()).toEqual({
        id: FIXED_ID,
        name: 'Jana',
        surname: 'Nováková',
        email: 'jana.novakova@example.cz',
        birthDate: '1990-05-31',
        instagram: '@jana.novakova',
        status: 'pending',
        createdAt: FIXED_NOW,
      });
    });

    it('given a form without a birth date, when a request is created, should store the birth date as null', () => {
      const request = ContactRequest.create(
        aNewContactRequest({ birthDate: '' }),
        context,
      );

      expect(request.birthDate).toBeNull();
    });

    it('given padded text and a mixed-case email, when a request is created, should trim the text and lowercase the email', () => {
      const request = ContactRequest.create(
        aNewContactRequest({
          name: '  Jana  ',
          surname: ' Nováková ',
          email: ' Jana@Example.CZ ',
          birthDate: ' 1990-05-31 ',
          instagram: ' @jana ',
        }),
        context,
      );

      expect(request.name).toBe('Jana');
      expect(request.surname).toBe('Nováková');
      expect(request.email).toBe('jana@example.cz');
      expect(request.birthDate).toBe('1990-05-31');
      expect(request.instagram).toBe('@jana');
    });

    it('given an Instagram profile link, when a request is created, should accept it', () => {
      const request = ContactRequest.create(
        aNewContactRequest({
          instagram: 'https://www.instagram.com/jana.novakova/',
        }),
        context,
      );

      expect(request.instagram).toBe(
        'https://www.instagram.com/jana.novakova/',
      );
    });

    it.each<[string, Partial<Record<ContactField, string>>, ContactField]>([
      ['a blank name', { name: '   ' }, 'name'],
      ['a blank surname', { surname: '' }, 'surname'],
      ['an email without a domain', { email: 'jana@' }, 'email'],
      [
        'an email without a top-level domain',
        { email: 'jana@example' },
        'email',
      ],
      [
        'a birth date that is not ISO',
        { birthDate: '31.05.1990' },
        'birthDate',
      ],
      [
        'a birth date that does not exist',
        { birthDate: '2001-02-30' },
        'birthDate',
      ],
      ['a birth date of today', { birthDate: '2026-12-13' }, 'birthDate'],
      ['a birth date in the future', { birthDate: '2030-01-01' }, 'birthDate'],
      ['a blank Instagram profile', { instagram: '' }, 'instagram'],
      [
        'an Instagram profile with a space',
        { instagram: 'jana novakova' },
        'instagram',
      ],
    ])(
      'given %s, when a request is created, should throw InvalidContactRequestError for that field',
      (_case, override, field) => {
        expect(
          invalidFieldsOf(() =>
            ContactRequest.create(aNewContactRequest(override), context),
          ),
        ).toEqual([field]);
      },
    );

    it('given several invalid fields, when a request is created, should list them all in form order', () => {
      expect(
        invalidFieldsOf(() =>
          ContactRequest.create(
            aNewContactRequest({ instagram: '', name: '', email: 'x' }),
            context,
          ),
        ),
      ).toEqual(['name', 'email', 'instagram']);
    });
  });

  describe('email status', () => {
    it('given a pending request, when the email is sent, should be sent', () => {
      const request = aContactRequest();

      request.markEmailSent();

      expect(request.status).toBe('sent');
    });

    it('given a pending request, when the email fails, should be failed', () => {
      const request = aContactRequest();

      request.markEmailFailed();

      expect(request.status).toBe('failed');
    });

    it('given a failed request, when the email is sent, should be sent', () => {
      const request = aContactRequest({ status: 'failed' });

      request.markEmailSent();

      expect(request.status).toBe('sent');
    });

    it.each(['sent', 'failed'] as const)(
      'given a sent request, when it is marked %s again, should throw ContactRequestEmailAlreadySentError',
      (next) => {
        const request = aContactRequest({ status: 'sent' });

        expect(() =>
          next === 'sent' ? request.markEmailSent() : request.markEmailFailed(),
        ).toThrow(ContactRequestEmailAlreadySentError);
      },
    );
  });
});
