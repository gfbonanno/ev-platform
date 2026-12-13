import type { z } from 'zod';
import {
  CreateContactRequest201Response,
  CreateContactRequest400Response,
  CreateContactRequestBody,
} from './generated/contact.zod.js';

// Zod schemas generated from openapi/. Regenerate with `pnpm generate`.
export * from './generated/contact.zod.js';

// TypeScript types of the same contract, for code that needs only types.
export type CreateContactRequest = z.infer<typeof CreateContactRequestBody>;
export type ContactRequestCreated = z.infer<
  typeof CreateContactRequest201Response
>;
export type ValidationErrorBody = z.infer<
  typeof CreateContactRequest400Response
>;
