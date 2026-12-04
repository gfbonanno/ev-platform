import type { Product } from "../domain/product";
import type { ProductRepository } from "../domain/product-repository";
import { astroMarketingEsencial } from "./data/astro-marketing-esencial";

const products: readonly Product[] = [astroMarketingEsencial];

/**
 * Products stored in the code. Later an API repository replaces it with the
 * same port, and nothing outside infrastructure changes.
 */
export const staticProductRepository: ProductRepository = {
  async findBySlug(slug) {
    return products.find((product) => product.slug === slug) ?? null;
  },
  async listSlugs() {
    return products.map((product) => product.slug);
  },
};
