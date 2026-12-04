import { describe, expect, it } from "vitest";
import type { SiteConfig } from "../domain/site-config";
import { buildPageMetadata } from "./page-metadata";

const config: SiteConfig = {
  name: "Marca",
  description: "Descripción de la marca",
  url: new URL("https://example.test"),
  locale: "es_ES",
};

describe("buildPageMetadata", () => {
  const metadata = buildPageMetadata(config, {
    title: "Curso A",
    description: "Sobre el curso A",
    path: "/cursos/curso-a",
  });

  it("sets the page title and description", () => {
    expect(metadata.title).toBe("Curso A");
    expect(metadata.description).toBe("Sobre el curso A");
  });

  it("sets the canonical URL of the page", () => {
    expect(metadata.alternates).toEqual({ canonical: "/cursos/curso-a" });
  });

  it("sets every Open Graph field, because Next.js replaces the parent ones", () => {
    expect(metadata.openGraph).toEqual({
      type: "website",
      siteName: "Marca",
      locale: "es_ES",
      title: "Curso A",
      description: "Sobre el curso A",
      url: "/cursos/curso-a",
    });
  });
});
