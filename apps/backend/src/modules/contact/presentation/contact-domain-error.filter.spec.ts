import { ArgumentsHost, BadRequestException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { InvalidContactRequestError } from '../domain/contact-request.errors.js';
import { ContactDomainErrorFilter } from './contact-domain-error.filter.js';

describe('ContactDomainErrorFilter', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('given an InvalidContactRequestError, when the filter catches it, should answer 400 with one message per field', () => {
    const baseCatch = vi
      .spyOn(BaseExceptionFilter.prototype, 'catch')
      .mockImplementation(() => undefined);
    const host = {} as ArgumentsHost;

    new ContactDomainErrorFilter().catch(
      new InvalidContactRequestError(['email', 'instagram']),
      host,
    );

    const [exception, passedHost] = baseCatch.mock.calls[0];
    expect(exception).toBeInstanceOf(BadRequestException);
    const badRequest = exception as BadRequestException;
    expect(badRequest.getStatus()).toBe(400);
    expect(badRequest.getResponse()).toMatchObject({
      message: [
        'email: is missing or not valid',
        'instagram: is missing or not valid',
      ],
    });
    expect(passedHost).toBe(host);
  });
});
