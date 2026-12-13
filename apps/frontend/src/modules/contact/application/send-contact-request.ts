import type { ContactGateway } from "../domain/contact-gateway";
import {
  invalidContactFields,
  type ContactField,
  type ContactRequest,
} from "../domain/contact-request";

export class InvalidContactRequestError extends Error {
  constructor(readonly fields: ContactField[]) {
    super(`Invalid contact request: ${fields.join(", ")}`);
    this.name = "InvalidContactRequestError";
  }
}

/** Cleans the request, checks it and sends it through the gateway. */
export async function sendContactRequest(
  gateway: ContactGateway,
  input: ContactRequest,
  today: Date = new Date(),
): Promise<void> {
  const request: ContactRequest = {
    name: input.name.trim(),
    surname: input.surname.trim(),
    email: input.email.trim(),
    country: input.country.trim(),
    language: input.language.trim(),
    birthDate: input.birthDate.trim(),
  };
  const fields = invalidContactFields(request, today);
  if (fields.length > 0) throw new InvalidContactRequestError(fields);
  await gateway.send(request);
}
