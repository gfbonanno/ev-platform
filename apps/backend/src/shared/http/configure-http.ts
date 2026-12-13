import type { INestApplication } from '@nestjs/common';
import { resolveCorsOptions } from './cors.js';

/**
 * HTTP settings that main.ts and the integration tests share, so the tests
 * run the app as production does.
 */
export function configureHttp(
  app: INestApplication,
  get: (key: string) => string | undefined,
): void {
  const cors = resolveCorsOptions(get);
  if (cors) {
    app.enableCors(cors);
  }
}
