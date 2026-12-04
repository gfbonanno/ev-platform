import { BulletList, Container, Eyebrow, Section } from "@/shared/ui";
import type { Product } from "../../domain/product";
import { EmphasizedText } from "../emphasized-text";

export type AudienceSectionProps = Pick<Product, "audience"> & {
  /** "Who it is for" in the current language. */
  eyebrow: string;
};

const HEADING_ID = "audience";

/** Who the product is for. */
export function AudienceSection({ audience, eyebrow }: AudienceSectionProps) {
  return (
    <Section background="white-cream" aria-labelledby={HEADING_ID}>
      <Container className="grid items-start gap-8 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 id={HEADING_ID} className="text-h1">
            <EmphasizedText {...audience.heading} />
          </h2>
        </div>
        <BulletList
          items={audience.items}
          className="gap-4 pt-3 text-[17px] leading-[26px]"
        />
      </Container>
    </Section>
  );
}
