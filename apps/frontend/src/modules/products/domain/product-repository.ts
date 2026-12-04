import type { Locale } from "@/modules/i18n";
import type { Product } from "./product";

/**
 * Port: where products come from. The domain defines it, and
 * infrastructure implements it (static JSON now, the API later).
 * A product has the same slug in every language; only its texts change.
 */
export interface ProductRepository {
  findBySlug(slug: string, locale: Locale): Promise<Product | null>;
  listSlugs(): Promise<string[]>;
}
