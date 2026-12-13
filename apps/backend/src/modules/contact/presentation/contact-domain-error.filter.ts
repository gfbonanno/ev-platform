import {
  ArgumentsHost,
  BadRequestException,
  Catch,
  ExceptionFilter,
} from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { InvalidContactRequestError } from '../domain/contact-request.errors.js';

/**
 * Turns contact domain errors into HTTP errors, so the domain does not know
 * about HTTP. The messages use the same "<field>: <reason>" form as the
 * schema validation, so the frontend reads both the same way.
 */
@Catch(InvalidContactRequestError)
export class ContactDomainErrorFilter
  extends BaseExceptionFilter
  implements ExceptionFilter
{
  catch(error: InvalidContactRequestError, host: ArgumentsHost): void {
    super.catch(
      new BadRequestException(
        error.fields.map((field) => `${field}: is missing or not valid`),
      ),
      host,
    );
  }
}
