import { formatMessage } from "@/modules/i18n";
import { BulletList, ButtonLink, Container, Section } from "@/shared/ui";
import type { Product } from "../../domain/product";

export type PurchaseSectionProps = Pick<Product, "priceNote" | "purchase"> & {
  /** The formatted price, or its placeholder. */
  priceLabel: string;
  /** Where the pay button goes. Until Stripe, the thank-you page. */
  payHref: string;
  labels: {
    eyebrow: string;
    includes: string;
    /** For example "Pay {price}". */
    pay: string;
  };
};

/** The anchor that the page buttons link to. */
export const PURCHASE_ANCHOR = "buy";

const HEADING_ID = "buy-title";

/** The purchase card. */
export function PurchaseSection({
  priceLabel,
  priceNote,
  purchase,
  payHref,
  labels,
}: PurchaseSectionProps) {
  return (
    <Section
      id={PURCHASE_ANCHOR}
      background="blush-white"
      aria-labelledby={HEADING_ID}
    >
      <Container className="max-w-[560px]">
        <div className="flex flex-col gap-5 rounded-lg bg-surface-000 p-6 text-center shadow-lift md:p-10">
          {/* Hidden visually; it still names the region for screen readers. */}
          <h2 id={HEADING_ID} className="sr-only">
            {labels.eyebrow}
          </h2>
          <p className="flex flex-col font-display text-[52px] leading-[56px]">
            <span>{priceLabel}</span>
            <small className="font-sans text-[15px] leading-[18px] text-ink-muted">
              {priceNote}
            </small>
          </p>
          <BulletList
            items={purchase.includes}
            aria-label={labels.includes}
            className="text-left"
          />
          <ButtonLink href={payHref} size="lg" block>
            {formatMessage(labels.pay, { price: priceLabel })}
          </ButtonLink>
          <p className="text-caption">{purchase.guarantee}</p>
        </div>
      </Container>
    </Section>
  );
}
