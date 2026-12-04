import { getProduct, listProductSlugs } from "./application/get-product";
import type { Product } from "./domain/product";
import { staticProductRepository } from "./infrastructure/static-product-repository";

export type {
  CurriculumItem,
  EmphasizedHeading,
  Product,
  Testimonial,
} from "./domain/product";
export { formatPrice, type Price } from "./domain/price";
export { priceLabel } from "./ui/price-label";
export {
  ProductLanding,
  type ProductLandingProps,
} from "./ui/product-landing";

/*
 * Composition root of the module: the use cases get their repository here.
 * To read products from the API later, change only this line.
 */
const repository = staticProductRepository;

export function findProduct(slug: string): Promise<Product | null> {
  return getProduct(repository, slug);
}

export function findProductSlugs(): Promise<string[]> {
  return listProductSlugs(repository);
}
