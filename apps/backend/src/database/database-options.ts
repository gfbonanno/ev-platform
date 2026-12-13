import { DataSourceOptions } from 'typeorm';
import { migrations } from './migrations/index.js';

export interface DatabaseConfig {
  url: string;
  /**
   * Lets the MySQL driver fetch the server's RSA key over a connection
   * without TLS. Turn it on only for local Docker and test databases.
   */
  allowPublicKeyRetrieval?: boolean;
  /**
   * Connects with TLS and checks the server certificate. RDS requires it.
   * The container image trusts the RDS certificate authority through
   * NODE_EXTRA_CA_CERTS.
   */
  tls?: boolean;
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
    ...(config.tls ? { ssl: { rejectUnauthorized: true } } : {}),
    extra: { allowPublicKeyRetrieval: config.allowPublicKeyRetrieval ?? false },
  };
}
