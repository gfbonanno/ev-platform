import type { Locale } from "@/modules/i18n";
import type { Product } from "../domain/product";
import type { ProductRepository } from "../domain/product-repository";
import astroMarketingEssentialsCs from "./data/astro-marketing-essentials/cs.json";
import astroMarketingEssentialsEn from "./data/astro-marketing-essentials/en.json";

/*
 * Each product has one static JSON file per language. The type annotation
 * makes the compiler check every file against Product.
 */
const products: readonly Record<Locale, Product>[] = [
  { en: astroMarketingEssentialsEn, cs: astroMarketingEssentialsCs },
];

/**
 * Products stored in the code. Later an API repository replaces it with the
 * same port, and nothing outside infrastructure changes.
 */
export const staticProductRepository: ProductRepository = {
  async findBySlug(slug, locale) {
    const product = products.find((byLocale) => byLocale.en.slug === slug);
    return product?.[locale] ?? null;
  },
  async listSlugs() {
    return products.map((byLocale) => byLocale.en.slug);
  },
};
