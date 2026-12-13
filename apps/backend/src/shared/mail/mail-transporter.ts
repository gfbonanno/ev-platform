import nodemailer, { type SendMailOptions } from 'nodemailer';
import type { SmtpConfig } from './smtp-config.js';

/** Injection token for the shared mail transporter. */
export const MAIL_TRANSPORTER = Symbol('MailTransporter');

/** The part of a Nodemailer transporter that the app uses. */
export interface MailTransporter {
  sendMail(options: SendMailOptions): Promise<unknown>;
}

/**
 * Creates a Nodemailer SMTP transporter. The timeouts keep a slow or dead
 * SMTP server from holding a send for minutes.
 */
export function createMailTransporter(config: SmtpConfig): MailTransporter {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}
