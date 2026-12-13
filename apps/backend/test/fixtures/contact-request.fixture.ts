import type { Mock } from 'vitest';
import {
  ContactRequest,
  ContactRequestProps,
  NewContactRequest,
} from '../../src/modules/contact/domain/contact-request.js';
import { ContactRequestRepository } from '../../src/modules/contact/domain/contact-request.repository.js';

export const FIXED_NOW = new Date('2026-12-13T10:00:00.000Z');
export const FIXED_ID = '0b9c1c9e-2f4e-4c55-9d43-5a2d7f0e8a11';

/** What a visitor sends through the contact form. */
export function aNewContactRequest(
  overrides: Partial<NewContactRequest> = {},
): NewContactRequest {
  return {
    name: 'Jana Nováková',
    email: 'jana.novakova@example.cz',
    phone: '+420 601 234 567',
    message: 'I would like an offer for a home charger.',
    consent: true,
    ...overrides,
  };
}

/** A stored contact request, as the repository returns it. */
export function aContactRequest(
  overrides: Partial<ContactRequestProps> = {},
): ContactRequest {
  const input = aNewContactRequest();
  return ContactRequest.restore({
    id: FIXED_ID,
    name: input.name,
    email: input.email,
    phone: input.phone ?? null,
    message: input.message,
    consentAt: FIXED_NOW,
    status: 'pending',
    createdAt: FIXED_NOW,
    ...overrides,
  });
}

export interface ContactRequestRepositoryMock extends ContactRequestRepository {
  nextId: Mock<ContactRequestRepository['nextId']>;
  save: Mock<ContactRequestRepository['save']>;
  findById: Mock<ContactRequestRepository['findById']>;
}

/** A repository port with every method mocked. */
export function aContactRequestRepositoryMock(): ContactRequestRepositoryMock {
  return {
    nextId: vi.fn<ContactRequestRepository['nextId']>(() => FIXED_ID),
    save: vi.fn<ContactRequestRepository['save']>(async () => undefined),
    findById: vi.fn<ContactRequestRepository['findById']>(async () => null),
  };
}
