import type { ContactRequest } from "./contact-request";

/**
 * The port that delivers a contact request to the team. An adapter in
 * infrastructure/ implements it: in memory now, the NestJS API later.
 */
export interface ContactGateway {
  send(request: ContactRequest): Promise<void>;
}
