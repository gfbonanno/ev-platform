import type { Metadata } from "next";
import type { SiteConfig } from "../domain/site-config";

export type PageMetadataInput = {
  title: string;
  description: string;
  /** Path of the page, for example "/cursos/astro-marketing-esencial". */
  path: string;
};

/**
 * Metadata for one page. Next.js merges metadata shallowly, so the page must
 * set every Open Graph field, not only the ones that change.
 */
export function buildPageMetadata(
  config: SiteConfig,
  { title, description, path }: PageMetadataInput,
): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: config.name,
      locale: config.locale,
      title,
      description,
      url: path,
    },
  };
}
