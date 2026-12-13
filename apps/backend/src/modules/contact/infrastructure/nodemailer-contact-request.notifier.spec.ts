import {
  aContactRequest,
  aMailTransporterMock,
  MAIL_FROM,
  TEAM_EMAIL,
} from '@test/fixtures/index.js';
import { renderContactRequestEmail } from './contact-request-email.template.js';
import { NodemailerContactRequestNotifier } from './nodemailer-contact-request.notifier.js';

describe('NodemailerContactRequestNotifier', () => {
  it('given a contact request, when the team is notified, should send the rendered email to the team with Reply-To the visitor', async () => {
    const transporter = aMailTransporterMock();
    const request = aContactRequest();

    await new NodemailerContactRequestNotifier(transporter, {
      from: MAIL_FROM,
      to: TEAM_EMAIL,
    }).notifyTeam(request);

    const email = renderContactRequestEmail(request);
    expect(transporter.sendMail).toHaveBeenCalledWith({
      from: MAIL_FROM,
      to: TEAM_EMAIL,
      replyTo: { name: 'Jana Nováková', address: 'jana.novakova@example.cz' },
      subject: email.subject,
      text: email.text,
      html: email.html,
    });
  });

  it('given the transporter fails, when the team is notified, should reject with its error', async () => {
    const transporter = aMailTransporterMock();
    transporter.sendMail.mockRejectedValue(new Error('connect ECONNREFUSED'));

    await expect(
      new NodemailerContactRequestNotifier(transporter, {
        from: MAIL_FROM,
        to: TEAM_EMAIL,
      }).notifyTeam(aContactRequest()),
    ).rejects.toThrow('ECONNREFUSED');
  });
});
