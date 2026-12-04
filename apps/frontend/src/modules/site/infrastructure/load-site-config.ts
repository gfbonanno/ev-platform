import type { SiteConfig } from "../domain/site-config";

const DEFAULT_URL = "http://localhost:3000";

type SiteEnv = Readonly<Record<string, string | undefined>>;

/**
 * Builds the site configuration from environment variables.
 * The env is a parameter, so tests pass their own values.
 */
export function loadSiteConfig(env: SiteEnv = process.env): SiteConfig {
  return {
    name: "Emily-Viktoria",
    description:
      "Marketing con astrología: cursos y agencia para lanzar campañas en el momento justo.",
    url: parseUrl(env.SITE_URL ?? DEFAULT_URL),
    locale: "es_ES",
  };
}

function parseUrl(value: string): URL {
  try {
    return new URL(value);
  } catch {
    throw new Error(`SITE_URL is not a valid URL: "${value}"`);
  }
}
