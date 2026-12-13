import type { ContactGateway } from "../domain/contact-gateway";
import type { ContactRequest } from "../domain/contact-request";

export type InMemoryContactGateway = ContactGateway & {
  readonly sent: readonly ContactRequest[];
};

/**
 * A gateway that keeps the requests in memory and sends no email. It stands
 * in for the NestJS API until the backend is deployed.
 */
export function createInMemoryContactGateway(): InMemoryContactGateway {
  const sent: ContactRequest[] = [];
  return {
    sent,
    async send(request) {
      sent.push(request);
    },
  };
}
