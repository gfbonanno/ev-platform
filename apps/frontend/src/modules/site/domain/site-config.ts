/** What the whole site needs to know about itself, in every language. */
export type SiteConfig = {
  name: string;
  /** Public base URL, used to build absolute URLs for SEO and link previews. */
  url: URL;
};
