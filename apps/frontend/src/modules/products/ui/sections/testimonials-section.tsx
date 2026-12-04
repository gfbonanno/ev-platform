import { formatMessage } from "@/modules/i18n";
import { Card, Container, Eyebrow, Section } from "@/shared/ui";
import type { Product, Testimonial } from "../../domain/product";

export type TestimonialsSectionProps = Pick<Product, "testimonials"> & {
  labels: {
    title: string;
    /** For example "{rating} of {max} stars". */
    rating: string;
  };
};

const MAX_RATING = 5;

/** "Ana López" → "AL". Brackets and dots in placeholders are ignored. */
function initialsOf(name: string): string {
  return name
    .replace(/[^\p{L}\s]/gu, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

function Stars({ rating, label }: { rating: number; label: string }) {
  return (
    <div
      role="img"
      aria-label={formatMessage(label, { rating, max: MAX_RATING })}
      className="text-[15px] tracking-[3px] text-accent-600"
    >
      {"★".repeat(rating)}
      {"☆".repeat(MAX_RATING - rating)}
    </div>
  );
}

function TestimonialCard({
  testimonial: { quote, author, role, rating },
  ratingLabel,
}: {
  testimonial: Testimonial;
  ratingLabel: string;
}) {
  return (
    <Card as="figure" className="m-0">
      <Stars rating={rating} label={ratingLabel} />
      <blockquote className="m-0 font-display text-[22px] leading-8 italic before:content-['“'] after:content-['”']">
        {quote}
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        <span
          aria-hidden="true"
          className="grid size-11 place-items-center rounded-pill bg-brand-200 font-semibold text-ink shadow-[0_0_0_3px_var(--color-surface-000),0_0_0_5px_var(--color-accent-300)]"
        >
          {initialsOf(author)}
        </span>
        <span className="flex flex-col">
          <b className="text-[15px]">{author}</b>
          <span className="text-caption">{role}</span>
        </span>
      </figcaption>
    </Card>
  );
}

/** What students say about the product. */
export function TestimonialsSection({
  testimonials,
  labels,
}: TestimonialsSectionProps) {
  return (
    <Section background="cream-blush" aria-label={labels.title}>
      <Container className="flex flex-col gap-8">
        <Eyebrow>{labels.title}</Eyebrow>
        <div className="grid gap-8 md:grid-cols-2">
          {testimonials.map((testimonial, index) => (
            <TestimonialCard
              key={`${index}-${testimonial.author}`}
              testimonial={testimonial}
              ratingLabel={labels.rating}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
