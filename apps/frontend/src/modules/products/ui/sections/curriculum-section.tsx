import { Card, Container, Eyebrow, Section } from "@/shared/ui";
import type { Product } from "../../domain/product";

export type CurriculumSectionProps = Pick<Product, "curriculum"> & {
  labels: { eyebrow: string; title: string };
};

const HEADING_ID = "curriculum";

/** What the student works on, module by module. */
export function CurriculumSection({ curriculum, labels }: CurriculumSectionProps) {
  return (
    <Section background="cream" aria-labelledby={HEADING_ID}>
      <Container className="flex flex-col gap-12">
        <div className="flex flex-col gap-3">
          <Eyebrow>{labels.eyebrow}</Eyebrow>
          <h2 id={HEADING_ID} className="text-h1">
            {labels.title}
          </h2>
        </div>
        <ol className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
          {curriculum.map((item) => (
            <Card as="li" key={item.label}>
              <Eyebrow className="text-brand-600">{item.label}</Eyebrow>
              <h3 className="text-h3">{item.title}</h3>
              <p className="text-body text-ink-muted">{item.description}</p>
            </Card>
          ))}
        </ol>
      </Container>
    </Section>
  );
}
