import { createMailTransporter } from '../../src/shared/mail/mail-transporter.js';
import { resolveSmtpConfig } from '../../src/shared/mail/smtp-config.js';
import { NodemailerContactRequestNotifier } from '../../src/modules/contact/infrastructure/nodemailer-contact-request.notifier.js';
import { aContactRequest, MAIL_FROM, TEAM_EMAIL } from '../fixtures/index.js';
import { mailpit } from '../support/mailpit.js';

describe('NodemailerContactRequestNotifier (integration)', () => {
  let notifier: NodemailerContactRequestNotifier;

  beforeAll(() => {
    const config = resolveSmtpConfig((key) => process.env[key]);
    notifier = new NodemailerContactRequestNotifier(
      createMailTransporter(config),
      { from: MAIL_FROM, to: TEAM_EMAIL },
    );
  });

  beforeEach(async () => {
    await mailpit.clear();
  });

  it('given a contact request, when the team is notified, should deliver one email to the team over SMTP', async () => {
    await notifier.notifyTeam(aContactRequest());

    const [message, ...others] = await mailpit.waitForMessages(1);
    expect(others).toHaveLength(0);
    expect(message.From).toEqual({
      Name: 'EV Platform',
      Address: 'no-reply@ev-platform.test',
    });
    expect(message.To.map((to) => to.Address)).toEqual([TEAM_EMAIL]);
    expect(message.ReplyTo.map((to) => to.Address)).toEqual([
      'jana.novakova@example.cz',
    ]);
    expect(message.Subject).toBe('New contact request: Jana Nováková');
  });

  it('given a contact request, when the team is notified, should carry the contact data in the text and HTML bodies', async () => {
    await notifier.notifyTeam(aContactRequest());

    const [message] = await mailpit.waitForMessages(1);
    expect(message.Text).toContain('Email:      jana.novakova@example.cz');
    expect(message.Text).toContain('Birth date: 1990-05-31');
    expect(message.Text).toContain(
      'Instagram profile: https://www.instagram.com/jana.novakova/',
    );
    expect(message.HTML).toContain(
      'href="https://www.instagram.com/jana.novakova/"',
    );
  });

  it('given HTML in the visitor name, when the team is notified, should deliver it escaped', async () => {
    await notifier.notifyTeam(aContactRequest({ name: '<b>Jana</b>' }));

    const [message] = await mailpit.waitForMessages(1);
    expect(message.HTML).toContain('&lt;b&gt;Jana&lt;/b&gt;');
    expect(message.HTML).not.toContain('<b>Jana</b>');
  });

  it('given only the separate SMTP_* settings, when the team is notified, should deliver the email', async () => {
    const smtp = new URL(process.env.SMTP_URL as string);
    const config = resolveSmtpConfig(
      (key) => ({ SMTP_HOST: smtp.hostname, SMTP_PORT: smtp.port })[key],
    );

    await new NodemailerContactRequestNotifier(createMailTransporter(config), {
      from: MAIL_FROM,
      to: TEAM_EMAIL,
    }).notifyTeam(aContactRequest());

    expect(await mailpit.waitForMessages(1)).toHaveLength(1);
  });

  it('given no SMTP server listens, when the team is notified, should reject', async () => {
    const unreachable = new NodemailerContactRequestNotifier(
      createMailTransporter({ host: '127.0.0.1', port: 1, secure: false }),
      { from: MAIL_FROM, to: TEAM_EMAIL },
    );

    await expect(unreachable.notifyTeam(aContactRequest())).rejects.toThrow();
  });
});
