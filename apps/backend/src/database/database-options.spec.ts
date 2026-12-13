import { databaseOptions } from './database-options.js';

describe('databaseOptions', () => {
  it('given TLS, when the options are built, should check the server certificate', () => {
    const options = databaseOptions({ url: 'mysql://db/app', tls: true });

    expect(options).toMatchObject({ ssl: { rejectUnauthorized: true } });
  });

  it('given no TLS, when the options are built, should set no ssl option', () => {
    const options = databaseOptions({ url: 'mysql://db/app' });

    expect(options).not.toHaveProperty('ssl');
  });

  it('given any config, when the options are built, should never sync the schema', () => {
    expect(databaseOptions({ url: 'mysql://db/app' })).toMatchObject({
      synchronize: false,
    });
  });
});
