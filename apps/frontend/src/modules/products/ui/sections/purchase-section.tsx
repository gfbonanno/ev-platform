import { BulletList, ButtonLink, Container, Eyebrow, Section } from "@/shared/ui";
import { formatPrice } from "../../domain/price";
import type { Product } from "../../domain/product";

export type PurchaseSectionProps = Pick<
  Product,
  "price" | "priceNote" | "purchase"
>;

/** The anchor that the page buttons link to. */
export const PURCHASE_ANCHOR = "comprar";

const HEADING_ID = "comprar-titulo";

/** The purchase card. Until Stripe is integrated, pay goes to /gracias. */
export function PurchaseSection({
  price,
  priceNote,
  purchase,
}: PurchaseSectionProps) {
  const formattedPrice = formatPrice(price);
  return (
    <Section
      id={PURCHASE_ANCHOR}
      background="blush-white"
      aria-labelledby={HEADING_ID}
    >
      <Container className="max-w-[560px]">
        <div className="flex flex-col gap-5 rounded-lg bg-surface-000 p-6 text-center shadow-lift md:p-10">
          <h2 id={HEADING_ID} className="m-0">
            <Eyebrow>Empieza hoy</Eyebrow>
          </h2>
          <p className="flex flex-col font-display text-[52px] leading-[56px]">
            <span>{formattedPrice}</span>
            <small className="font-sans text-[15px] leading-[18px] text-ink-muted">
              {priceNote}
            </small>
          </p>
          <BulletList
            items={purchase.includes}
            aria-label="Incluye"
            className="text-left"
          />
          <ButtonLink href="/gracias" size="lg" block>
            Pagar {formattedPrice}
          </ButtonLink>
          <p className="text-caption">{purchase.guarantee}</p>
        </div>
      </Container>
    </Section>
  );
}
