import type { ReactNode } from "react";
import { localizedPath, type Dictionary, type Locale } from "@/modules/i18n";
import { PageMain, SiteHeader } from "@/modules/site";
import { ButtonLink } from "@/shared/ui";
import type { Product } from "../domain/product";
import { AudienceSection } from "./sections/audience-section";
import { CurriculumSection } from "./sections/curriculum-section";
import { ProductHero } from "./sections/product-hero";
import { TestimonialsSection } from "./sections/testimonials-section";

export type ProductLandingProps = {
  product: Product;
  locale: Locale;
  /** The product page texts in the current language. */
  texts: Dictionary["product"];
  /** Where the header and hero buttons go, for example "#contact". */
  actionHref: string;
  /**
   * The closing section of the page, for example the contact form. The page
   * passes it in, so this module does not depend on the contact module.
   */
  children?: ReactNode;
};

/**
 * The landing page of one product, composed from its sections. Each section
 * gets only the data and the texts it shows.
 * The header floats over the hero, so the hero gradient shows behind it.
 */
export function ProductLanding({
  product,
  locale,
  texts,
  actionHref,
  children,
}: ProductLandingProps) {
  return (
    <div className="relative flex flex-1 flex-col">
      <div className="absolute inset-x-0 top-0 z-10">
        <SiteHeader
          homeHref={localizedPath(locale, "/")}
          action={
            <ButtonLink
              href={actionHref}
              variant="secondary"
              className="px-4 whitespace-nowrap md:px-6"
            >
              {texts.contactCta}
            </ButtonLink>
          }
        />
      </div>
      <PageMain className="flex-1">
        <ProductHero
          name={product.name}
          badge={product.badge}
          lead={product.lead}
          ctaLabel={texts.heroCta}
          ctaHref={actionHref}
        />
        <AudienceSection audience={product.audience} />
        <CurriculumSection
          curriculum={product.curriculum}
          labels={{ title: texts.curriculumTitle }}
        />
        <TestimonialsSection
          testimonials={product.testimonials}
          labels={{ title: texts.testimonials, rating: texts.rating }}
        />
        {children}
      </PageMain>
    </div>
  );
}
