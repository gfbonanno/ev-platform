import type { ContactRequest } from './contact-request.js';

/** Port: tells the team about a new contact request. */
export interface ContactRequestNotifier {
  /** Resolves when the message is accepted. Rejects when it is not. */
  notifyTeam(request: ContactRequest): Promise<void>;
}
