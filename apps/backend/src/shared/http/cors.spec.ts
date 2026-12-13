import { resolveCorsOptions } from './cors.js';

function envOf(values: Record<string, string>) {
  return (key: string): string | undefined => values[key];
}

describe('resolveCorsOptions', () => {
  it('given no CORS_ORIGINS, when the options are resolved, should turn CORS off', () => {
    expect(resolveCorsOptions(envOf({}))).toBeUndefined();
  });

  it('given an empty CORS_ORIGINS, when the options are resolved, should turn CORS off', () => {
    expect(resolveCorsOptions(envOf({ CORS_ORIGINS: ' , ' }))).toBeUndefined();
  });

  it('given two origins, when the options are resolved, should allow only them, for GET and POST with JSON', () => {
    const options = resolveCorsOptions(
      envOf({
        CORS_ORIGINS: 'https://gfbonanno.github.io, http://localhost:3000',
      }),
    );

    expect(options).toEqual({
      origin: ['https://gfbonanno.github.io', 'http://localhost:3000'],
      methods: ['GET', 'POST'],
      allowedHeaders: ['Content-Type'],
      maxAge: 600,
    });
  });

  it.each([
    'https://gfbonanno.github.io/ev-platform',
    'https://example.com/',
    'gfbonanno.github.io',
    'ftp://example.com',
    '*',
  ])(
    'given "%s", which is not an origin, when the options are resolved, should throw',
    (origin) => {
      expect(() => resolveCorsOptions(envOf({ CORS_ORIGINS: origin }))).toThrow(
        'not an origin',
      );
    },
  );
});
