import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CoursePage, { generateMetadata, generateStaticParams } from "./page";

// notFound() throws a special Next.js error. Here it throws a plain one, so
// the test can check that the page called it.
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
  usePathname: () => "/en/courses/astro-marketing-esencial/",
}));

const paramsFor = (lang: string, slug: string) => ({
  params: Promise.resolve({ lang, slug }),
});

describe("Course page", () => {
  it("builds one page per product at build time", async () => {
    await expect(generateStaticParams()).resolves.toEqual([
      { slug: "astro-marketing-esencial" },
    ]);
  });

  it("shows the product name as the main heading", async () => {
    render(await CoursePage(paramsFor("en", "astro-marketing-esencial")));

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Astro Marketing Esencial",
      }),
    ).toBeInTheDocument();
  });

  it("uses the texts of the language in the URL", async () => {
    render(await CoursePage(paramsFor("cs", "astro-marketing-esencial")));

    expect(screen.getByRole("link", { name: "Koupit kurz" })).toBeInTheDocument();
  });

  it("returns the not found page for an unknown slug", async () => {
    await expect(CoursePage(paramsFor("en", "unknown"))).rejects.toThrow(
      "NOT_FOUND",
    );
  });

  it("returns the not found page for an unknown language", async () => {
    await expect(
      CoursePage(paramsFor("es", "astro-marketing-esencial")),
    ).rejects.toThrow("NOT_FOUND");
  });

  it("sets the canonical URL and the language alternates", async () => {
    const metadata = await generateMetadata(
      paramsFor("cs", "astro-marketing-esencial"),
    );

    expect(metadata.title).toBe("Astro Marketing Esencial");
    expect(metadata.alternates).toEqual({
      canonical: "/cs/courses/astro-marketing-esencial",
      languages: {
        en: "/en/courses/astro-marketing-esencial",
        cs: "/cs/courses/astro-marketing-esencial",
      },
    });
  });
});
