import type { Metadata } from "next";
import { localeSettings, type Locale } from "@/modules/i18n";
import type { SiteConfig } from "../domain/site-config";
import { languageAlternates } from "./language-alternates";
import { buildOpenGraph } from "./open-graph";

export type PageMetadataInput = {
  locale: Locale;
  title: string;
  description: string;
  /** Path of the page without the locale, for example "/courses/a". */
  path: string;
};

/**
 * Metadata for one page. Next.js merges metadata shallowly, so the page must
 * set every Open Graph field, not only the ones that change.
 */
export function buildPageMetadata(
  config: SiteConfig,
  { locale, title, description, path }: PageMetadataInput,
): Metadata {
  const alternates = languageAlternates(locale, path);
  return {
    title,
    description,
    alternates,
    openGraph: buildOpenGraph(config, {
      title,
      description,
      url: alternates.canonical,
      locale: localeSettings[locale].openGraph,
    }),
  };
}
