// Same rules as apps/frontend/src/modules/contact/domain/instagram.ts.

/** Instagram usernames: up to 30 letters, digits, dots and underscores. */
const USERNAME = '[A-Za-z0-9._]{1,30}';

/** "@ada.lovelace" or "ada.lovelace". */
const HANDLE = new RegExp(`^@?${USERNAME}$`);

/** "https://www.instagram.com/ada.lovelace/", also without scheme or www. */
const PROFILE_LINK = new RegExp(
  `^(?:https?://)?(?:www\\.)?instagram\\.com/${USERNAME}/?(?:[?#]\\S*)?$`,
  'i',
);

/** Whether the text is an Instagram @username or a link to a profile. */
export function isInstagramProfile(value: string): boolean {
  const text = value.trim();
  return HANDLE.test(text) || PROFILE_LINK.test(text);
}
