import { Badge, ButtonLink, Container } from "@/shared/ui";
import type { Product } from "../../domain/product";
import { PURCHASE_ANCHOR } from "./purchase-section";

/** Only the fields the hero shows, not the whole product. */
export type ProductHeroProps = Pick<Product, "name" | "badge" | "lead"> & {
  /** The formatted price, or its placeholder. */
  priceLabel: string;
  /** "I want the course" in the current language. */
  ctaLabel: string;
};

export function ProductHero({
  name,
  badge,
  lead,
  priceLabel,
  ctaLabel,
}: ProductHeroProps) {
  return (
    // The top padding leaves room for the header that floats over the hero.
    <section className="bg-hero-dawn pt-28 pb-24 md:pt-36 md:pb-40">
      <Container className="flex flex-col items-center gap-6 text-center">
        <Badge tone="gold">{badge}</Badge>
        <h1 className="text-display max-w-[860px]">{name}</h1>
        <p className="text-lead max-w-[640px] text-ink">{lead}</p>
        <ButtonLink
          href={`#${PURCHASE_ANCHOR}`}
          size="lg"
          className="bg-ink hover:bg-ink/90"
        >
          {ctaLabel} · {priceLabel}
        </ButtonLink>
      </Container>
    </section>
  );
}
