import type { ContactRequestNotifier } from '../domain/contact-request.notifier.js';
import { ContactRequestRepository } from '../domain/contact-request.repository.js';

export type SendContactRequestEmailResult =
  | { outcome: 'sent' }
  | { outcome: 'failed'; error: string }
  | { outcome: 'already-sent' }
  | { outcome: 'not-found' };

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Sends the team email for one stored contact request and records the
 * result as its status: `sent` or `failed`. A failed send never throws. It
 * returns the error text, so the caller can log it.
 */
export class SendContactRequestEmailUseCase {
  constructor(
    private readonly repository: ContactRequestRepository,
    private readonly notifier: ContactRequestNotifier,
  ) {}

  async execute(id: string): Promise<SendContactRequestEmailResult> {
    const request = await this.repository.findById(id);
    if (!request) {
      return { outcome: 'not-found' };
    }
    if (request.status === 'sent') {
      return { outcome: 'already-sent' };
    }

    let result: SendContactRequestEmailResult;
    try {
      await this.notifier.notifyTeam(request);
      request.markEmailSent();
      result = { outcome: 'sent' };
    } catch (error) {
      request.markEmailFailed();
      result = { outcome: 'failed', error: messageOf(error) };
    }

    await this.repository.save(request);
    return result;
  }
}
