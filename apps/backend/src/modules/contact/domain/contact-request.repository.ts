import { ContactRequest } from './contact-request.js';

/** Port: how the contact domain stores and reads contact requests. */
export interface ContactRequestRepository {
  /** Returns a new unique id for a contact request. */
  nextId(): string;
  save(request: ContactRequest): Promise<void>;
  findById(id: string): Promise<ContactRequest | null>;
}
