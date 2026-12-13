/** The separate database settings, as Kubernetes injects them. */
export function aDatabaseSettingsEnv(
  overrides: Record<string, string> = {},
): Record<string, string> {
  return {
    DATABASE_HOST: 'db.internal',
    DATABASE_PORT: '3306',
    DATABASE_USERNAME: 'ev_app',
    DATABASE_PASSWORD: 'p@ss:w/rd',
    DATABASE_NAME: 'ev_platform',
    ...overrides,
  };
}

/** Splits a mysql:// URL into the separate DATABASE_* settings. */
export function databaseSettingsEnvFromUrl(
  url: string,
): Record<string, string> {
  const parsed = new URL(url);
  return {
    DATABASE_HOST: parsed.hostname,
    DATABASE_PORT: parsed.port,
    DATABASE_USERNAME: decodeURIComponent(parsed.username),
    DATABASE_PASSWORD: decodeURIComponent(parsed.password),
    DATABASE_NAME: parsed.pathname.slice(1),
  };
}
