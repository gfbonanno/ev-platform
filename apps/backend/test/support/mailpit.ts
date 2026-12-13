import { inject } from 'vitest';

interface Address {
  Name: string;
  Address: string;
}

/** A message as the Mailpit API returns it. */
export interface MailpitMessage {
  ID: string;
  From: Address;
  To: Address[];
  ReplyTo: Address[];
  Subject: string;
  Text: string;
  HTML: string;
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${inject('mailpitUrl')}/api/v1${path}`, init);
  if (!response.ok) {
    throw new Error(`Mailpit ${path} answered ${response.status}`);
  }
  return (await response.json()) as T;
}

/** Client for the Mailpit container that integration tests send email to. */
export const mailpit = {
  /** Deletes every message. Call it before each test that reads email. */
  async clear(): Promise<void> {
    await fetch(`${inject('mailpitUrl')}/api/v1/messages`, {
      method: 'DELETE',
    });
  },

  /** The full messages that Mailpit holds, oldest first. */
  async messages(): Promise<MailpitMessage[]> {
    const list = await api<{ messages: Array<{ ID: string }> }>('/messages');
    const full = await Promise.all(
      list.messages.map((summary) =>
        api<MailpitMessage>(`/message/${summary.ID}`),
      ),
    );
    return full.reverse();
  },

  /**
   * Waits until Mailpit holds `count` messages and returns them. Sending is
   * asynchronous, so tests wait instead of reading once.
   */
  async waitForMessages(
    count: number,
    timeoutMs = 5_000,
  ): Promise<MailpitMessage[]> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      const messages = await this.messages();
      if (messages.length >= count || Date.now() > deadline) {
        return messages;
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  },
};
