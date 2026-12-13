import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface.js';

/**
 * Builds the CORS options from CORS_ORIGINS: a comma-separated list of the
 * web origins that may call the API from a browser, for example
 * "https://gfbonanno.github.io". Without CORS_ORIGINS, browsers on other
 * origins cannot call the API.
 */
export function resolveCorsOptions(
  get: (key: string) => string | undefined,
): CorsOptions | undefined {
  const origins = (get('CORS_ORIGINS') ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (origins.length === 0) {
    return undefined;
  }

  for (const origin of origins) {
    if (!isOrigin(origin)) {
      throw new Error(
        `CORS_ORIGINS holds "${origin}", which is not an origin. Use scheme and host only, for example https://example.com.`,
      );
    }
  }

  return {
    origin: origins,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
    maxAge: 600,
  };
}

/** True for "https://host" or "http://host:port", with no path. */
function isOrigin(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      (url.protocol === 'https:' || url.protocol === 'http:') &&
      url.origin === value
    );
  } catch {
    return false;
  }
}
