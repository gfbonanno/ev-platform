import type { Metadata } from "next";
import type { SiteConfig } from "../domain/site-config";

/**
 * The metadata of the root layout. Pages inherit it and set only their own
 * title, which Next.js puts into the template: "Page · Brand".
 */
export function buildRootMetadata(config: SiteConfig): Metadata {
  return {
    metadataBase: config.url,
    title: { default: config.name, template: `%s · ${config.name}` },
    description: config.description,
    openGraph: {
      type: "website",
      siteName: config.name,
      locale: config.locale,
      title: config.name,
      description: config.description,
      url: "/",
    },
    twitter: { card: "summary_large_image" },
  };
}
