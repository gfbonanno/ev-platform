import { DataSource } from 'typeorm';
import { resolveDatabaseConfig } from '../../src/database/database-config.js';
import { databaseOptions } from '../../src/database/database-options.js';

describe('Database TLS (integration)', () => {
  // The MySQL container serves TLS with a self-signed certificate that
  // nothing trusts, which shows that the app really checks the certificate.
  it('given DATABASE_TLS=true and a server certificate the app does not trust, when it connects, should refuse the connection', async () => {
    const config = resolveDatabaseConfig(
      (key) =>
        ({ DATABASE_URL: process.env.DATABASE_URL, DATABASE_TLS: 'true' })[key],
    );
    const dataSource = new DataSource(databaseOptions(config));

    await expect(dataSource.initialize()).rejects.toThrow(/certificate/i);
  });

  it('given DATABASE_TLS is not set, when it connects to the same server, should connect', async () => {
    const dataSource = new DataSource(
      databaseOptions(resolveDatabaseConfig((key) => process.env[key])),
    );

    await dataSource.initialize();
    expect(dataSource.isInitialized).toBe(true);
    await dataSource.destroy();
  });
});
