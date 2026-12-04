import type { Product } from "../domain/product";
import type { ProductRepository } from "../domain/product-repository";

/** The product for a landing page, or null if no product has that slug. */
export function getProduct(
  repository: ProductRepository,
  slug: string,
): Promise<Product | null> {
  return repository.findBySlug(slug);
}

/** The slugs of all products, to build their pages at build time. */
export function listProductSlugs(
  repository: ProductRepository,
): Promise<string[]> {
  return repository.listSlugs();
}
