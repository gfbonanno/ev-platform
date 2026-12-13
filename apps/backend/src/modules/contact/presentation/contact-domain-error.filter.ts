import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { ContactConsentRequiredError } from '../domain/contact-request.errors.js';

/**
 * Turns contact domain errors into HTTP errors, so the domain does not know
 * about HTTP. The schema already rejects missing consent; this filter is the
 * safety net if a rule in the domain and the schema ever disagree.
 */
@Catch(ContactConsentRequiredError)
export class ContactDomainErrorFilter
  extends BaseExceptionFilter
  implements ExceptionFilter
{
  catch(error: ContactConsentRequiredError, host: ArgumentsHost): void {
    super.catch(new BadRequestException([`consent: ${error.message}`]), host);
  }
}
