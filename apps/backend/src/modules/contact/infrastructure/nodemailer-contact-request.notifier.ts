import type { MailTransporter } from '../../../shared/mail/mail-transporter.js';
import type { ContactRequest } from '../domain/contact-request.js';
import type { ContactRequestNotifier } from '../domain/contact-request.notifier.js';
import { renderContactRequestEmail } from './contact-request-email.template.js';

export interface TeamEmailAddresses {
  /** The sender, for example "EV Platform <no-reply@example.com>". */
  from: string;
  /** The team mailbox that receives contact requests. */
  to: string;
}

/** Sends the team email for a contact request through Nodemailer (SMTP). */
export class NodemailerContactRequestNotifier implements ContactRequestNotifier {
  constructor(
    private readonly transporter: MailTransporter,
    private readonly addresses: TeamEmailAddresses,
  ) {}

  async notifyTeam(request: ContactRequest): Promise<void> {
    const email = renderContactRequestEmail(request);
    await this.transporter.sendMail({
      from: this.addresses.from,
      to: this.addresses.to,
      // The team answers the visitor straight from the email.
      replyTo: {
        name: `${request.name} ${request.surname}`,
        address: request.email,
      },
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
  }
}
