import { describe, expect, it } from "vitest";
import type { SiteConfig } from "../domain/site-config";
import { buildPageMetadata } from "./page-metadata";

const config: SiteConfig = {
  name: "Brand",
  url: new URL("https://example.test"),
};

describe("buildPageMetadata", () => {
  const metadata = buildPageMetadata(config, {
    locale: "en",
    title: "Course A",
    description: "About course A",
    path: "/courses/course-a",
  });

  it("sets the page title and description", () => {
    expect(metadata.title).toBe("Course A");
    expect(metadata.description).toBe("About course A");
  });

  it("sets the canonical URL and the URL of each language version", () => {
    expect(metadata.alternates).toEqual({
      canonical: "/en/courses/course-a",
      languages: {
        en: "/en/courses/course-a",
        cs: "/cs/courses/course-a",
      },
    });
  });

  it("sets every Open Graph field, because Next.js replaces the parent ones", () => {
    expect(metadata.openGraph).toEqual({
      type: "website",
      siteName: "Brand",
      locale: "en_US",
      title: "Course A",
      description: "About course A",
      url: "/en/courses/course-a",
    });
  });
});
