import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createMailTransporter, MAIL_TRANSPORTER } from './mail-transporter.js';
import { resolveSmtpConfig } from './smtp-config.js';

/**
 * Gives every module one Nodemailer SMTP transporter. The SMTP settings
 * come from SMTP_URL or the separate SMTP_* environment variables.
 */
@Global()
@Module({
  providers: [
    {
      provide: MAIL_TRANSPORTER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createMailTransporter(
          resolveSmtpConfig((key) => config.get<string>(key)),
        ),
    },
  ],
  exports: [MAIL_TRANSPORTER],
})
export class MailModule {}
