import { z } from 'zod';
import type { DatabaseConfig } from './database-options.js';

/**
 * The separate database settings. In production, Kubernetes injects them
 * from the AWS Secrets Manager secret through External Secrets Operator.
 */
const databaseSettingsSchema = z.object({
  DATABASE_HOST: z.string().min(1),
  DATABASE_PORT: z.coerce.number().int().positive().default(3306),
  DATABASE_USERNAME: z.string().min(1),
  DATABASE_PASSWORD: z.string(),
  DATABASE_NAME: z.string().min(1),
});

const SETTING_KEYS = Object.keys(databaseSettingsSchema.shape);

/**
 * Builds the database configuration from environment variables.
 *
 * - If DATABASE_URL is set, it uses it. This is for local Docker and tests.
 * - If not, it builds the URL from DATABASE_HOST, DATABASE_PORT (default
 *   3306), DATABASE_USERNAME, DATABASE_PASSWORD and DATABASE_NAME.
 * - DATABASE_TLS=true connects with TLS and checks the server certificate.
 *
 * Errors name the variables, never their values.
 */
export function resolveDatabaseConfig(
  get: (key: string) => string | undefined,
): DatabaseConfig {
  const allowPublicKeyRetrieval =
    get('DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL') === 'true';
  const tls = get('DATABASE_TLS') === 'true';

  const url = get('DATABASE_URL');
  if (url) {
    return { url, allowPublicKeyRetrieval, tls };
  }

  const values = Object.fromEntries(
    SETTING_KEYS.map((key) => [key, get(key) || undefined]),
  );
  if (Object.values(values).every((value) => value === undefined)) {
    throw new Error(
      'Set DATABASE_URL, or DATABASE_HOST, DATABASE_USERNAME, DATABASE_PASSWORD and DATABASE_NAME. See .env.example.',
    );
  }

  const parsed = databaseSettingsSchema.safeParse(values);
  if (!parsed.success) {
    const keys = parsed.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`Invalid database settings. Check: ${keys.join(', ')}.`);
  }

  const settings = parsed.data;
  const built = new URL(
    `mysql://${settings.DATABASE_HOST}:${settings.DATABASE_PORT}`,
  );
  built.username = encodeURIComponent(settings.DATABASE_USERNAME);
  built.password = encodeURIComponent(settings.DATABASE_PASSWORD);
  built.pathname = `/${encodeURIComponent(settings.DATABASE_NAME)}`;
  return { url: built.toString(), allowPublicKeyRetrieval, tls };
}
