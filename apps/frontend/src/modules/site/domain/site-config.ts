/** What the whole site needs to know about itself. */
export type SiteConfig = {
  name: string;
  description: string;
  /** Public base URL, used to build absolute URLs for SEO and link previews. */
  url: URL;
  /** Open Graph locale, for example "es_ES". */
  locale: string;
};
