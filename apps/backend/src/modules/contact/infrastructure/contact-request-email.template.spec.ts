import { aContactRequest } from '@test/fixtures/index.js';
import { renderContactRequestEmail } from './contact-request-email.template.js';

describe('renderContactRequestEmail', () => {
  it('given a contact request, when the email is rendered, should name the visitor in the subject', () => {
    const email = renderContactRequestEmail(aContactRequest());

    expect(email.subject).toBe('New contact request: Jana Nováková');
  });

  it('given a contact request, when the email is rendered, should list every field in the text', () => {
    const { text } = renderContactRequestEmail(aContactRequest());

    expect(text).toContain('Name:       Jana');
    expect(text).toContain('Surname:    Nováková');
    expect(text).toContain('Email:      jana.novakova@example.cz');
    expect(text).toContain('Birth date: 1990-05-31');
    expect(text).toContain('Instagram:  @jana.novakova');
    expect(text).toContain(
      'Instagram profile: https://www.instagram.com/jana.novakova/',
    );
    expect(text).toContain('Received:   2026-12-13 10:00 UTC');
    expect(text).toContain('Request id: 0b9c1c9e-2f4e-4c55-9d43-5a2d7f0e8a11');
  });

  it('given a request without a birth date, when the email is rendered, should say it was not given', () => {
    const { text, html } = renderContactRequestEmail(
      aContactRequest({ birthDate: null }),
    );

    expect(text).toContain('Birth date: Not given');
    expect(html).toContain('Not given');
  });

  it('given a contact request, when the email is rendered, should link the Instagram profile and the email in the HTML', () => {
    const { html } = renderContactRequestEmail(aContactRequest());

    expect(html).toContain(
      '<a href="https://www.instagram.com/jana.novakova/">@jana.novakova</a>',
    );
    expect(html).toContain(
      '<a href="mailto:jana.novakova@example.cz">jana.novakova@example.cz</a>',
    );
  });

  it('given HTML in the visitor data, when the email is rendered, should escape it', () => {
    const { html } = renderContactRequestEmail(
      aContactRequest({ name: '<script>alert(1)</script>', surname: 'O"Neil' }),
    );

    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('O&quot;Neil');
  });

  it('given line breaks in the name, when the email is rendered, should keep the subject on one line', () => {
    const { subject } = renderContactRequestEmail(
      aContactRequest({ name: 'Jana\r\nBcc: someone@example.com' }),
    );

    expect(subject).not.toMatch(/[\r\n]/);
  });
});
