import type { Metadata } from "next";
import type { SiteConfig } from "../domain/site-config";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

export type OpenGraphPage = {
  title: string;
  description: string;
  /** The page URL path, with its locale. */
  url: string;
  /** og:locale, for example "en_US". */
  locale: string;
};

/** All the Open Graph fields of a page, for link previews. */
export function buildOpenGraph(
  config: SiteConfig,
  page: OpenGraphPage,
): OpenGraph {
  return {
    type: "website",
    siteName: config.name,
    locale: page.locale,
    title: page.title,
    description: page.description,
    url: page.url,
  };
}
