import type { Metadata } from "next";
import type { SiteConfig } from "../domain/site-config";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/** All the Open Graph fields of a page, for link previews. */
export function buildOpenGraph(
  config: SiteConfig,
  page: { title: string; description: string; path: string },
): OpenGraph {
  return {
    type: "website",
    siteName: config.name,
    locale: config.locale,
    title: page.title,
    description: page.description,
    url: page.path,
  };
}
