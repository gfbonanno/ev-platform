import { SiteHeader } from "@/modules/site";
import { ButtonLink } from "@/shared/ui";
import type { Product } from "../domain/product";
import { ProductHero } from "./sections/product-hero";

export type ProductLandingProps = {
  product: Product;
};

/**
 * The landing page of one product, composed from its sections.
 * The dawn gradient sits behind the header and the hero, and fades to white.
 */
export function ProductLanding({ product }: ProductLandingProps) {
  return (
    <div className="bg-hero-dawn flex flex-1 flex-col">
      <SiteHeader
        action={
          <ButtonLink href="#comprar" variant="secondary">
            Comprar curso
          </ButtonLink>
        }
      />
      <main className="flex-1">
        <ProductHero
          name={product.name}
          badge={product.badge}
          lead={product.lead}
          price={product.price}
        />
      </main>
    </div>
  );
}
