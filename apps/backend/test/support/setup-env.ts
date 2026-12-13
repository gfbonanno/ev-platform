import { inject } from 'vitest';
import { MAIL_FROM, TEAM_EMAIL } from '../fixtures/index.js';

// Points the app under test at the MySQL container from global-setup.ts.
// The container has no TLS, so the driver may fetch the server's RSA key.
process.env.DATABASE_URL = inject('databaseUrl');
process.env.DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL = 'true';

// Sends email through the Mailpit container. Tests read it back with
// test/support/mailpit.ts.
process.env.SMTP_URL = inject('smtpUrl');
process.env.MAIL_FROM = MAIL_FROM;
process.env.CONTACT_TEAM_EMAIL = TEAM_EMAIL;
