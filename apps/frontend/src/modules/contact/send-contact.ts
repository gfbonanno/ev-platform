import { sendContactRequest } from "./application/send-contact-request";
import type { ContactRequest } from "./domain/contact-request";
import { createInMemoryContactGateway } from "./infrastructure/in-memory-contact-gateway";

/*
 * Composition root of the module: the use case gets its gateway here.
 * To send through the NestJS API later, change only this line.
 * It is a separate file from index.ts because the client form imports it.
 */
const gateway = createInMemoryContactGateway();

export function sendContact(request: ContactRequest): Promise<void> {
  return sendContactRequest(gateway, request);
}
