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

const HANDLE_CAPTURE = new RegExp(`^@?(${USERNAME})$`);
const PROFILE_LINK_CAPTURE = new RegExp(
  `^(?:https?://)?(?:www\\.)?instagram\\.com/(${USERNAME})/?(?:[?#]\\S*)?$`,
  'i',
);

/**
 * The canonical profile link for an @username or a profile link, for
 * example "https://www.instagram.com/ada.lovelace/". Null when the value
 * is not an Instagram profile. The link holds only the username, so query
 * strings from the visitor never reach it.
 */
export function instagramProfileUrl(value: string): string | null {
  const text = value.trim();
  const username =
    HANDLE_CAPTURE.exec(text)?.[1] ?? PROFILE_LINK_CAPTURE.exec(text)?.[1];
  return username ? `https://www.instagram.com/${username}/` : null;
}
