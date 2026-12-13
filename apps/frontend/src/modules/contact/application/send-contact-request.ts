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
): Promise<void> {
  const request: ContactRequest = {
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
  };
  const fields = invalidContactFields(request);
  if (fields.length > 0) throw new InvalidContactRequestError(fields);
  await gateway.send(request);
}
