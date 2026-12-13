import { anSmtpSettingsEnv } from '@test/fixtures/index.js';
import { resolveSmtpConfig } from './smtp-config.js';

function envOf(values: Record<string, string>) {
  return (key: string): string | undefined => values[key];
}

describe('resolveSmtpConfig', () => {
  it('given the separate settings, when the config is resolved, should use the host, port and login', () => {
    const config = resolveSmtpConfig(envOf(anSmtpSettingsEnv()));

    expect(config).toEqual({
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      auth: { user: 'apikey', pass: 's3cr3t:pass' },
    });
  });

  it('given SMTP_URL and the separate settings, when the config is resolved, should use SMTP_URL', () => {
    const config = resolveSmtpConfig(
      envOf({ ...anSmtpSettingsEnv(), SMTP_URL: 'smtp://localhost:1026' }),
    );

    expect(config).toEqual({ host: 'localhost', port: 1026, secure: false });
  });

  it('given port 465 without SMTP_SECURE, when the config is resolved, should use TLS', () => {
    const config = resolveSmtpConfig(
      envOf(anSmtpSettingsEnv({ SMTP_PORT: '465' })),
    );

    expect(config.secure).toBe(true);
  });

  it('given SMTP_SECURE false on port 465, when the config is resolved, should not use TLS from the start', () => {
    const config = resolveSmtpConfig(
      envOf(anSmtpSettingsEnv({ SMTP_PORT: '465', SMTP_SECURE: 'false' })),
    );

    expect(config.secure).toBe(false);
  });

  it('given no SMTP_PORT, when the config is resolved, should use port 587', () => {
    const env = anSmtpSettingsEnv();
    delete env.SMTP_PORT;

    expect(resolveSmtpConfig(envOf(env)).port).toBe(587);
  });

  it('given no SMTP_USERNAME, when the config is resolved, should not log in', () => {
    const env = anSmtpSettingsEnv();
    delete env.SMTP_USERNAME;

    expect(resolveSmtpConfig(envOf(env)).auth).toBeUndefined();
  });

  it('given settings without SMTP_HOST, when the config is resolved, should throw naming the variable and not the password', () => {
    const env = anSmtpSettingsEnv();
    delete env.SMTP_HOST;

    const resolve = () => resolveSmtpConfig(envOf(env));

    expect(resolve).toThrow('SMTP_HOST');
    expect(resolve).not.toThrow('s3cr3t');
  });

  it('given SMTP_SECURE that is not true or false, when the config is resolved, should throw naming it', () => {
    expect(() =>
      resolveSmtpConfig(envOf(anSmtpSettingsEnv({ SMTP_SECURE: 'yes' }))),
    ).toThrow('SMTP_SECURE');
  });

  it('given an SMTP_URL with a login, when the config is resolved, should decode it', () => {
    const config = resolveSmtpConfig(
      envOf({ SMTP_URL: 'smtp://user%40x:p%3Ass@localhost:1026' }),
    );

    expect(config.auth).toEqual({ user: 'user@x', pass: 'p:ss' });
  });

  it('given an smtps:// URL without a port, when the config is resolved, should use TLS on port 465', () => {
    expect(
      resolveSmtpConfig(envOf({ SMTP_URL: 'smtps://mail.example.com' })),
    ).toMatchObject({ port: 465, secure: true });
  });

  it('given a URL that is not SMTP, when the config is resolved, should throw', () => {
    expect(() =>
      resolveSmtpConfig(envOf({ SMTP_URL: 'http://localhost' })),
    ).toThrow('smtp://');
  });

  it('given no SMTP variables, when the config is resolved, should throw', () => {
    expect(() => resolveSmtpConfig(envOf({}))).toThrow('SMTP_URL');
  });
});
