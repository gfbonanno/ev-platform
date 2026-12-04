import type { Metadata } from "next";
import { localeSettings, type Locale } from "@/modules/i18n";
import type { SiteConfig } from "../domain/site-config";
import { languageAlternates } from "./language-alternates";
import { buildOpenGraph } from "./open-graph";

export type RootMetadataInput = {
  locale: Locale;
  /** The site description in that language. */
  description: string;
};

/**
 * The metadata of the root layout. Pages inherit it and set only their own
 * title, which Next.js puts into the template: "Page · Brand".
 */
export function buildRootMetadata(
  config: SiteConfig,
  { locale, description }: RootMetadataInput,
): Metadata {
  const alternates = languageAlternates(locale, "/");
  return {
    metadataBase: config.url,
    title: { default: config.name, template: `%s · ${config.name}` },
    description,
    alternates,
    openGraph: buildOpenGraph(config, {
      title: config.name,
      description,
      url: alternates.canonical,
      locale: localeSettings[locale].openGraph,
    }),
    twitter: { card: "summary_large_image" },
  };
}
