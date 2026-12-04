import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageMain } from "@/modules/site";
import {
  Badge,
  Button,
  ButtonLink,
  Container,
  Eyebrow,
  Section,
  type SectionBackground,
} from "@/shared/ui";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const colorGroups: { name: string; tokens: string[] }[] = [
  { name: "Surfaces", tokens: ["surface-000", "surface-100", "surface-200"] },
  { name: "Text and lines", tokens: ["ink", "ink-muted", "line", "line-strong"] },
  { name: "Granada (brand)", tokens: ["brand-200", "brand-500", "brand-600", "brand-700"] },
  { name: "Lavender (accent)", tokens: ["accent-300", "accent-500", "accent-600"] },
  { name: "Sun and status", tokens: ["sun-400", "success", "danger"] },
];

const textStyles = [
  { className: "text-display", label: "Display" },
  { className: "text-h1", label: "Heading 1" },
  { className: "text-h2", label: "Heading 2" },
  { className: "text-h3", label: "Heading 3" },
  { className: "text-lead", label: "Lead" },
  { className: "text-body", label: "Body" },
  { className: "text-caption", label: "Caption" },
];

const backgrounds: SectionBackground[] = [
  "white",
  "white-cream",
  "cream",
  "cream-blush",
  "blush-white",
];

function Group({ title, children }: { title: string; children: ReactNode }) {
  const id = `ds-${title.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <Section aria-labelledby={id} className="py-12 md:py-12">
      <Container className="flex flex-col gap-6">
        <h2 id={id} className="text-h2">
          {title}
        </h2>
        {children}
      </Container>
    </Section>
  );
}

export default function DesignSystemPage() {
  return (
    <PageMain>
      <Container className="flex flex-col gap-4 pt-16">
        <Eyebrow>Granada + Lavender</Eyebrow>
        <h1 className="text-display">Design system</h1>
        <p className="text-lead max-w-2xl">
          Design tokens and base components of the site. This page is internal
          and hidden from search engines.
        </p>
      </Container>

      <Group title="Colors">
        {colorGroups.map((group) => (
          <div key={group.name} className="flex flex-col gap-3">
            <h3 className="text-h3">{group.name}</h3>
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {group.tokens.map((token) => (
                <li key={token} className="flex flex-col gap-2">
                  <span
                    aria-hidden="true"
                    className="h-16 rounded-md border border-line"
                    style={{ background: `var(--color-${token})` }}
                  />
                  <code className="text-caption">{token}</code>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Group>

      <Group title="Typography">
        <ul className="flex flex-col gap-4">
          {textStyles.map((style) => (
            <li key={style.className} className="flex flex-col gap-1">
              <code className="text-caption">{style.className}</code>
              <span className={style.className}>
                {style.label}: campaigns at the right moment
              </span>
            </li>
          ))}
        </ul>
        <p className="text-h1">
          Text with <em className="text-brand-600">italic emphasis.</em>
        </p>
      </Group>

      <Group title="Buttons">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
          <ButtonLink href="#ds-buttons" variant="secondary">
            Link that looks like a button
          </ButtonLink>
        </div>
        <Button block>Full width</Button>
      </Group>

      <Group title="Badges">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Default</Badge>
          <Badge tone="gold">Online course · Start any time</Badge>
          <Badge tone="lavender">Lavender</Badge>
        </div>
        <div className="flex flex-col gap-2">
          <Eyebrow>Default eyebrow</Eyebrow>
          <Eyebrow className="text-brand-600">Granada eyebrow</Eyebrow>
        </div>
      </Group>

      <Group title="Section backgrounds">
        <p className="text-body text-ink-muted">
          Each background starts with the color the previous one ends with, so
          the bands blend into each other.
        </p>
      </Group>
      {backgrounds.map((background) => (
        <Section key={background} background={background}>
          <Container>
            <code className="text-caption">background=&quot;{background}&quot;</code>
          </Container>
        </Section>
      ))}
    </PageMain>
  );
}
