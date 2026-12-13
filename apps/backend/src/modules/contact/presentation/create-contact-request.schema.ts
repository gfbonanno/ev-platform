import { z } from 'zod';

/** The body of POST /contact-requests. Unknown fields are dropped. */
export const createContactRequestSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  phone: z.string().trim().max(32).nullish(),
  message: z.string().trim().min(1).max(5000),
  consent: z.literal(true, { error: 'consent must be true' }),
});

export type CreateContactRequestBody = z.infer<
  typeof createContactRequestSchema
>;
