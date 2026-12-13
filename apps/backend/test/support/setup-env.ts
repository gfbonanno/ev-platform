import { inject } from 'vitest';

// Points the app under test at the MySQL container from global-setup.ts.
// The container has no TLS, so the driver may fetch the server's RSA key.
process.env.DATABASE_URL = inject('databaseUrl');
process.env.DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL = 'true';
