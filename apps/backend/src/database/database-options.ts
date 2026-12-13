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
