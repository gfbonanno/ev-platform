import type { Product } from "./product";

/**
 * Port: where products come from. The domain defines it, and
 * infrastructure implements it (a static file now, the API later).
 */
export interface ProductRepository {
  findBySlug(slug: string): Promise<Product | null>;
  listSlugs(): Promise<string[]>;
}
