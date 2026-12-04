/** The id of each page's <main>, so the skip link can jump to it. */
export const MAIN_CONTENT_ID = "content";

export type SkipLinkProps = {
  /** "Skip to content" in the current language. */
  label: string;
};

/**
 * The first focusable element of every page. Keyboard users press Tab once
 * and Enter to skip the header. It stays hidden until it has focus.
 */
export function SkipLink({ label }: SkipLinkProps) {
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-pill focus:bg-ink focus:px-5 focus:py-3 focus:text-on-brand"
    >
      {label}
    </a>
  );
}
