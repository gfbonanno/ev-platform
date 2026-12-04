import type { Locale } from "@/modules/i18n";
import type { Product } from "../domain/product";
import type { ProductRepository } from "../domain/product-repository";

/**
 * The product for a landing page in one language, or null if no product has
 * that slug.
 */
export function getProduct(
  repository: ProductRepository,
  slug: string,
  locale: Locale,
): Promise<Product | null> {
  return repository.findBySlug(slug, locale);
}

/** The slugs of all products, to build their pages at build time. */
export function listProductSlugs(
  repository: ProductRepository,
): Promise<string[]> {
  return repository.listSlugs();
}
