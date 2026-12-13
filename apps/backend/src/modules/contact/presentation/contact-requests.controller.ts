import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  UseFilters,
} from '@nestjs/common';
import type { CreateContactRequestResult } from '../application/create-contact-request.use-case.js';
import { CreateContactRequestUseCase } from '../application/create-contact-request.use-case.js';
import { ContactDomainErrorFilter } from './contact-domain-error.filter.js';
import type { CreateContactRequestBody } from './create-contact-request.schema.js';
import { createContactRequestSchema } from './create-contact-request.schema.js';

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
    @Body({ schema: createContactRequestSchema })
    body: CreateContactRequestBody,
  ): Promise<CreateContactRequestResult> {
    return this.createContactRequest.execute(body);
  }
}
