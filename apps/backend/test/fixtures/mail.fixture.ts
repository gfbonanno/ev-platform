import type { SendMailOptions } from 'nodemailer';
import type { Mock } from 'vitest';
import type { MailTransporter } from '../../src/shared/mail/mail-transporter.js';

export const TEAM_EMAIL = 'team@ev-platform.test';
export const MAIL_FROM = 'EV Platform <no-reply@ev-platform.test>';

export interface MailTransporterMock extends MailTransporter {
  sendMail: Mock<(options: SendMailOptions) => Promise<unknown>>;
}

/** A mail transporter that accepts every message without sending it. */
export function aMailTransporterMock(): MailTransporterMock {
  return {
    sendMail: vi.fn(async (_options: SendMailOptions) => ({
      messageId: '<test@ev-platform.test>',
    })),
  };
}

/** The separate SMTP settings, as Kubernetes injects them. */
export function anSmtpSettingsEnv(
  overrides: Record<string, string> = {},
): Record<string, string> {
  return {
    SMTP_HOST: 'smtp.example.com',
    SMTP_PORT: '587',
    SMTP_USERNAME: 'apikey',
    SMTP_PASSWORD: 's3cr3t:pass',
    ...overrides,
  };
}
