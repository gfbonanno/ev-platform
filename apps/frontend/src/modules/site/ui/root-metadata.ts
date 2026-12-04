import type { Metadata } from "next";
import type { SiteConfig } from "../domain/site-config";
import { buildOpenGraph } from "./open-graph";

/**
 * The metadata of the root layout. Pages inherit it and set only their own
 * title, which Next.js puts into the template: "Page · Brand".
 */
export function buildRootMetadata(config: SiteConfig): Metadata {
  return {
    metadataBase: config.url,
    title: { default: config.name, template: `%s · ${config.name}` },
    description: config.description,
    openGraph: buildOpenGraph(config, {
      title: config.name,
      description: config.description,
      path: "/",
    }),
    twitter: { card: "summary_large_image" },
  };
}
