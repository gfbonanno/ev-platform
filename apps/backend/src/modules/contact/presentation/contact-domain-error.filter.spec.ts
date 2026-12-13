import { ArgumentsHost, BadRequestException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { ContactConsentRequiredError } from '../domain/contact-request.errors.js';
import { ContactDomainErrorFilter } from './contact-domain-error.filter.js';

describe('ContactDomainErrorFilter', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('given a ContactConsentRequiredError, when the filter catches it, should answer 400 Bad Request', () => {
    const baseCatch = vi
      .spyOn(BaseExceptionFilter.prototype, 'catch')
      .mockImplementation(() => undefined);
    const host = {} as ArgumentsHost;

    new ContactDomainErrorFilter().catch(
      new ContactConsentRequiredError(),
      host,
    );

    const [exception, passedHost] = baseCatch.mock.calls[0];
    expect(exception).toBeInstanceOf(BadRequestException);
    expect((exception as BadRequestException).getStatus()).toBe(400);
    expect(
      JSON.stringify((exception as BadRequestException).getResponse()),
    ).toContain('consent');
    expect(passedHost).toBe(host);
  });
});
