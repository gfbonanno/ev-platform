import { isInstagramProfile } from './instagram.js';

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
