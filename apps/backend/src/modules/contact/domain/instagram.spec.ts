import { instagramProfileUrl, isInstagramProfile } from './instagram.js';

describe('isInstagramProfile', () => {
  it.each([
    '@ada.lovelace',
    'ada_lovelace',
    'instagram.com/ada.lovelace',
    'https://www.instagram.com/ada.lovelace/',
    'https://instagram.com/ada?igsh=abc123',
    '  @ada  ',
  ])('given "%s", when it is checked, should accept it', (value) => {
    expect(isInstagramProfile(value)).toBe(true);
  });

  it.each([
    '',
    'ada lovelace',
    '@',
    `@${'a'.repeat(31)}`,
    'https://instagram.com/',
    'https://instagram.com/ada/posts/123',
    'https://example.com/ada',
  ])('given "%s", when it is checked, should reject it', (value) => {
    expect(isInstagramProfile(value)).toBe(false);
  });
});

describe('instagramProfileUrl', () => {
  it.each([
    ['@ada.lovelace', 'https://www.instagram.com/ada.lovelace/'],
    ['ada_lovelace', 'https://www.instagram.com/ada_lovelace/'],
    ['instagram.com/ada', 'https://www.instagram.com/ada/'],
    ['http://INSTAGRAM.com/ada/', 'https://www.instagram.com/ada/'],
    ['https://instagram.com/ada?igsh=abc123', 'https://www.instagram.com/ada/'],
  ])(
    'given "%s", when the profile link is built, should return %s',
    (value, url) => {
      expect(instagramProfileUrl(value)).toBe(url);
    },
  );

  it('given a value that is not a profile, when the profile link is built, should return null', () => {
    expect(instagramProfileUrl('https://example.com/ada')).toBeNull();
  });
});
