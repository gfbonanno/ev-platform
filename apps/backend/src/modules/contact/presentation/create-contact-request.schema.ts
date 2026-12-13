import { z } from 'zod';

/**
 * The body of POST /contact-requests, with the same fields as the frontend
 * form. The schema checks types and lengths. The domain checks the business
 * rules: required fields, the email format, a past birth date and the
 * Instagram profile. Unknown fields are dropped.
 */
export const createContactRequestSchema = z.object({
  name: z.string().max(120),
  surname: z.string().max(120),
  email: z.string().max(254),
  /** ISO date "YYYY-MM-DD". The frontend sends "" when it is left out. */
  birthDate: z
    .string()
    .max(10)
    .nullish()
    .transform((value) => value ?? ''),
  /** An @username or a link to the profile. */
  instagram: z.string().max(255),
});

export type CreateContactRequestBody = z.infer<
  typeof createContactRequestSchema
>;
