import { DataSourceOptions } from 'typeorm';
import { migrations } from './migrations/index.js';

export interface DatabaseConfig {
  url: string;
  /**
   * Lets the MySQL driver fetch the server's RSA key over a connection
   * without TLS. Turn it on only for local Docker and test databases.
   */
  allowPublicKeyRetrieval?: boolean;
}

/**
 * Connection options shared by the Nest app, the TypeORM CLI and the test
 * setup, so all three use the same driver settings and migrations.
 */
export function databaseOptions(config: DatabaseConfig): DataSourceOptions {
  return {
    type: 'mysql',
    url: config.url,
    timezone: 'Z',
    synchronize: false,
    migrations,
    extra: { allowPublicKeyRetrieval: config.allowPublicKeyRetrieval ?? false },
  };
}

/** Reads the database configuration from environment variables. */
export function databaseConfigFromEnv(
  get: (key: string) => string | undefined,
): DatabaseConfig {
  const url = get('DATABASE_URL');
  if (!url) {
    throw new Error('DATABASE_URL is not set. Copy .env.example to .env.');
  }
  return {
    url,
    allowPublicKeyRetrieval:
      get('DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL') === 'true',
  };
}
