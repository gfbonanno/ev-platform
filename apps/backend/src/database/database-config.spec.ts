import { aDatabaseSettingsEnv } from '@test/fixtures/index.js';
import { resolveDatabaseConfig } from './database-config.js';

function envOf(values: Record<string, string>) {
  return (key: string): string | undefined => values[key];
}

describe('resolveDatabaseConfig', () => {
  it('given DATABASE_URL, when the config is resolved, should use it', () => {
    const config = resolveDatabaseConfig(
      envOf({ ...aDatabaseSettingsEnv(), DATABASE_URL: 'mysql://local/db' }),
    );

    expect(config).toEqual({
      url: 'mysql://local/db',
      allowPublicKeyRetrieval: false,
      tls: false,
    });
  });

  it('given the separate settings, when the config is resolved, should build an encoded URL', () => {
    const config = resolveDatabaseConfig(envOf(aDatabaseSettingsEnv()));

    expect(config.url).toBe(
      'mysql://ev_app:p%40ss%3Aw%2Frd@db.internal:3306/ev_platform',
    );
  });

  it('given no DATABASE_PORT, when the config is resolved, should use port 3306', () => {
    const env = aDatabaseSettingsEnv();
    delete env.DATABASE_PORT;

    expect(resolveDatabaseConfig(envOf(env)).url).toContain(
      '@db.internal:3306/',
    );
  });

  it('given DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL is true, when the config is resolved, should allow it', () => {
    const config = resolveDatabaseConfig(
      envOf({
        ...aDatabaseSettingsEnv(),
        DATABASE_ALLOW_PUBLIC_KEY_RETRIEVAL: 'true',
      }),
    );

    expect(config.allowPublicKeyRetrieval).toBe(true);
  });

  it('given settings without DATABASE_HOST, when the config is resolved, should throw naming the variable and not the password', () => {
    const env = aDatabaseSettingsEnv();
    delete env.DATABASE_HOST;

    const resolve = () => resolveDatabaseConfig(envOf(env));

    expect(resolve).toThrow('DATABASE_HOST');
    expect(resolve).not.toThrow('p@ss');
  });

  it('given a port that is not a number, when the config is resolved, should throw naming DATABASE_PORT', () => {
    expect(() =>
      resolveDatabaseConfig(
        envOf({ ...aDatabaseSettingsEnv(), DATABASE_PORT: 'abc' }),
      ),
    ).toThrow('DATABASE_PORT');
  });

  it('given no database variables, when the config is resolved, should throw', () => {
    expect(() => resolveDatabaseConfig(envOf({}))).toThrow('DATABASE_URL');
  });

  it.each([
    ['DATABASE_URL', { DATABASE_URL: 'mysql://local/db' }],
    ['the separate settings', aDatabaseSettingsEnv()],
  ])(
    'given DATABASE_TLS=true with %s, when the config is resolved, should turn TLS on',
    (_label, env) => {
      expect(
        resolveDatabaseConfig(envOf({ ...env, DATABASE_TLS: 'true' })).tls,
      ).toBe(true);
    },
  );
});
