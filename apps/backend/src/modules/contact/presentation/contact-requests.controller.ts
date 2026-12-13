import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  UseFilters,
} from '@nestjs/common';
import type {
  ContactRequestCreated,
  CreateContactRequest,
} from '@ev-platform/api-contract';
import { CreateContactRequestBody } from '@ev-platform/api-contract';
import { CreateContactRequestUseCase } from '../application/create-contact-request.use-case.js';
import { ContactDomainErrorFilter } from './contact-domain-error.filter.js';

/**
 * Implements `createContactRequest` from packages/api-contract. The request
 * schema is generated from the OpenAPI contract, so the body this controller
 * accepts is the body the contract describes.
 */
@Controller('contact-requests')
@UseFilters(ContactDomainErrorFilter)
export class ContactRequestsController {
  constructor(
    @Inject(CreateContactRequestUseCase)
    private readonly createContactRequest: CreateContactRequestUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body({ schema: CreateContactRequestBody })
    body: CreateContactRequest,
  ): Promise<ContactRequestCreated> {
    return this.createContactRequest.execute({
      ...body,
      // The contract allows a missing or null birth date. The domain
      // reads "" as "left out", like the frontend.
      birthDate: body.birthDate ?? '',
    });
  }
}
