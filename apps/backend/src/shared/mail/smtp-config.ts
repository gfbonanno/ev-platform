import { z } from 'zod';

export interface SmtpConfig {
  host: string;
  port: number;
  /** true: TLS from the start (port 465). false: STARTTLS when offered. */
  secure: boolean;
  auth?: { user: string; pass: string };
}

/**
 * The separate SMTP settings. In production, Kubernetes injects them from
 * the AWS Secrets Manager secret through External Secrets Operator.
 */
const smtpSettingsSchema = z.object({
  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_SECURE: z.enum(['true', 'false']).optional(),
  SMTP_USERNAME: z.string().min(1).optional(),
  SMTP_PASSWORD: z.string().optional(),
});

const SETTING_KEYS = Object.keys(smtpSettingsSchema.shape);

function fromUrl(url: string): SmtpConfig {
  const parsed = new URL(url);
  if (parsed.protocol !== 'smtp:' && parsed.protocol !== 'smtps:') {
    throw new Error('SMTP_URL must start with smtp:// or smtps://.');
  }
  const secure = parsed.protocol === 'smtps:';
  return {
    host: parsed.hostname,
    port: Number(parsed.port) || (secure ? 465 : 587),
    secure,
    ...(parsed.username
      ? {
          auth: {
            user: decodeURIComponent(parsed.username),
            pass: decodeURIComponent(parsed.password),
          },
        }
      : {}),
  };
}

/**
 * Builds the SMTP configuration for Nodemailer from environment variables.
 *
 * - If SMTP_URL is set, it uses it, for example `smtp://localhost:1026` for
 *   the local Mailpit. Use `smtps://` for TLS from the start.
 * - If not, it uses SMTP_HOST, SMTP_PORT (default 587), SMTP_SECURE (default:
 *   true on port 465), SMTP_USERNAME and SMTP_PASSWORD.
 *
 * Errors name the variables, never their values.
 */
export function resolveSmtpConfig(
  get: (key: string) => string | undefined,
): SmtpConfig {
  const url = get('SMTP_URL');
  if (url) {
    return fromUrl(url);
  }

  const values = Object.fromEntries(
    SETTING_KEYS.map((key) => [key, get(key) || undefined]),
  );
  if (Object.values(values).every((value) => value === undefined)) {
    throw new Error(
      'Set SMTP_URL, or SMTP_HOST and the other SMTP_* settings. See .env.example.',
    );
  }

  const parsed = smtpSettingsSchema.safeParse(values);
  if (!parsed.success) {
    const keys = parsed.error.issues.map((issue) => issue.path.join('.'));
    throw new Error(`Invalid SMTP settings. Check: ${keys.join(', ')}.`);
  }

  const settings = parsed.data;
  return {
    host: settings.SMTP_HOST,
    port: settings.SMTP_PORT,
    secure: settings.SMTP_SECURE
      ? settings.SMTP_SECURE === 'true'
      : settings.SMTP_PORT === 465,
    ...(settings.SMTP_USERNAME
      ? {
          auth: {
            user: settings.SMTP_USERNAME,
            pass: settings.SMTP_PASSWORD ?? '',
          },
        }
      : {}),
  };
}
