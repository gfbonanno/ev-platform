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
  title: "Sistema de diseño",
  robots: { index: false, follow: false },
};

const colorGroups: { name: string; tokens: string[] }[] = [
  { name: "Superficies", tokens: ["surface-000", "surface-100", "surface-200"] },
  { name: "Texto y líneas", tokens: ["ink", "ink-muted", "line", "line-strong"] },
  { name: "Granada", tokens: ["brand-200", "brand-500", "brand-600", "brand-700"] },
  { name: "Lavanda", tokens: ["accent-300", "accent-500", "accent-600"] },
  { name: "Sol y estado", tokens: ["sun-400", "success", "danger"] },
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
        <Eyebrow>Granada + Lavanda</Eyebrow>
        <h1 className="text-display">Sistema de diseño</h1>
        <p className="text-lead max-w-2xl">
          Tokens y componentes base de la web. Esta página es interna y no se
          indexa.
        </p>
      </Container>

      <Group title="Colores">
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

      <Group title="Tipografía">
        <ul className="flex flex-col gap-4">
          {textStyles.map((style) => (
            <li key={style.className} className="flex flex-col gap-1">
              <code className="text-caption">{style.className}</code>
              <span className={style.className}>
                {style.label}: campañas en el momento justo
              </span>
            </li>
          ))}
        </ul>
        <p className="text-h1">
          Texto con <em className="text-brand-600">énfasis en itálica.</em>
        </p>
      </Group>

      <Group title="Botones">
        <div className="flex flex-wrap items-center gap-4">
          <Button>Primario</Button>
          <Button variant="secondary">Secundario</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="lg">Grande</Button>
          <Button disabled>Desactivado</Button>
          <ButtonLink href="#ds-botones" variant="secondary">
            Enlace con aspecto de botón
          </ButtonLink>
        </div>
        <Button block>Ancho completo</Button>
      </Group>

      <Group title="Badges">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>Por defecto</Badge>
          <Badge tone="gold">Curso online · Empieza cuando quieras</Badge>
          <Badge tone="lavender">Lavanda</Badge>
        </div>
        <div className="flex flex-col gap-2">
          <Eyebrow>Eyebrow por defecto</Eyebrow>
          <Eyebrow className="text-brand-600">Eyebrow en granada</Eyebrow>
        </div>
      </Group>

      <Group title="Fondos de sección">
        <p className="text-body text-ink-muted">
          Cada fondo empieza con el color en el que acaba el anterior, así las
          bandas se funden.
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
