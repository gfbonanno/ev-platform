import { PageMain, SiteHeader } from "@/modules/site";
import { ButtonLink } from "@/shared/ui";
import type { Product } from "../domain/product";
import { AudienceSection } from "./sections/audience-section";
import { CurriculumSection } from "./sections/curriculum-section";
import { ProductHero } from "./sections/product-hero";
import {
  PURCHASE_ANCHOR,
  PurchaseSection,
} from "./sections/purchase-section";
import { TestimonialsSection } from "./sections/testimonials-section";

export type ProductLandingProps = {
  product: Product;
};

/**
 * The landing page of one product, composed from its sections.
 * The header floats over the hero, so the hero gradient shows behind it.
 */
export function ProductLanding({ product }: ProductLandingProps) {
  return (
    <div className="relative flex flex-1 flex-col">
      <div className="absolute inset-x-0 top-0 z-10">
        <SiteHeader
          action={
            <ButtonLink
              href={`#${PURCHASE_ANCHOR}`}
              variant="secondary"
              className="px-4 whitespace-nowrap md:px-6"
            >
              Comprar curso
            </ButtonLink>
          }
        />
      </div>
      <PageMain className="flex-1">
        <ProductHero
          name={product.name}
          badge={product.badge}
          lead={product.lead}
          price={product.price}
        />
        <AudienceSection audience={product.audience} />
        <CurriculumSection curriculum={product.curriculum} />
        <TestimonialsSection testimonials={product.testimonials} />
        <PurchaseSection
          price={product.price}
          priceNote={product.priceNote}
          purchase={product.purchase}
        />
      </PageMain>
    </div>
  );
}
