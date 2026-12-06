import {
  localeSettings,
  localizedPath,
  type Dictionary,
  type Locale,
} from "@/modules/i18n";
import { PageMain, SiteHeader } from "@/modules/site";
import { ButtonLink } from "@/shared/ui";
import type { Product } from "../domain/product";
import { priceLabel } from "./price-label";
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
  locale: Locale;
  /** The product page texts in the current language. */
  texts: Dictionary["product"];
};

/**
 * The landing page of one product, composed from its sections. Each section
 * gets only the data and the texts it shows.
 * The header floats over the hero, so the hero gradient shows behind it.
 */
export function ProductLanding({ product, locale, texts }: ProductLandingProps) {
  const price = priceLabel(
    product.price,
    localeSettings[locale].intl,
    texts.pricePlaceholder,
  );
  return (
    <div className="relative flex flex-1 flex-col">
      <div className="absolute inset-x-0 top-0 z-10">
        <SiteHeader
          homeHref={localizedPath(locale, "/")}
          action={
            <ButtonLink
              href={`#${PURCHASE_ANCHOR}`}
              variant="secondary"
              className="px-4 whitespace-nowrap md:px-6"
            >
              {texts.buyCourse}
            </ButtonLink>
          }
        />
      </div>
      <PageMain className="flex-1">
        <ProductHero
          name={product.name}
          badge={product.badge}
          lead={product.lead}
          priceLabel={price}
          ctaLabel={texts.heroCta}
        />
        <AudienceSection
          audience={product.audience}
          eyebrow={texts.audienceEyebrow}
        />
        <CurriculumSection
          curriculum={product.curriculum}
          labels={{
            eyebrow: texts.curriculumEyebrow,
            title: texts.curriculumTitle,
          }}
        />
        <TestimonialsSection
          testimonials={product.testimonials}
          labels={{ title: texts.testimonials, rating: texts.rating }}
        />
        <PurchaseSection
          priceLabel={price}
          priceNote={product.priceNote}
          purchase={product.purchase}
          payHref={localizedPath(locale, "/thank-you")}
          labels={{
            eyebrow: texts.purchaseEyebrow,
            includes: texts.includes,
            pay: texts.pay,
          }}
        />
      </PageMain>
    </div>
  );
}
