import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CoursePage, { generateMetadata, generateStaticParams } from "./page";

// notFound() throws a special Next.js error. Here it throws a plain one, so
// the test can check that the page called it.
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
  usePathname: () => "/en/courses/astro-marketing-essentials/",
}));

const paramsFor = (lang: string, slug: string) => ({
  params: Promise.resolve({ lang, slug }),
});

describe("Course page", () => {
  it("builds one page per product at build time", async () => {
    await expect(generateStaticParams()).resolves.toEqual([
      { slug: "astro-marketing-essentials" },
    ]);
  });

  it("shows the product name as the main heading", async () => {
    render(await CoursePage(paramsFor("en", "astro-marketing-essentials")));

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Astro Marketing Essentials",
      }),
    ).toBeInTheDocument();
  });

  it("uses the texts of the language in the URL", async () => {
    render(await CoursePage(paramsFor("cs", "astro-marketing-essentials")));

    expect(
      screen.getByRole("link", { name: "Kontaktujte nás" }),
    ).toBeInTheDocument();
  });

  it("ends with the contact form that the buttons link to", async () => {
    render(await CoursePage(paramsFor("en", "astro-marketing-essentials")));

    const contact = screen.getByRole("region", {
      name: "Questions about the course?",
    });
    expect(contact).toHaveAttribute("id", "contact");
    expect(screen.getByRole("link", { name: "Contact us" })).toHaveAttribute(
      "href",
      "#contact",
    );
    expect(
      screen.getByRole("link", { name: "Ask about the course" }),
    ).toHaveAttribute("href", "#contact");
  });

  it("returns the not found page for an unknown slug", async () => {
    await expect(CoursePage(paramsFor("en", "unknown"))).rejects.toThrow(
      "NOT_FOUND",
    );
  });

  it("returns the not found page for an unknown language", async () => {
    await expect(
      CoursePage(paramsFor("es", "astro-marketing-essentials")),
    ).rejects.toThrow("NOT_FOUND");
  });

  it("sets the canonical URL and the language alternates", async () => {
    const metadata = await generateMetadata(
      paramsFor("cs", "astro-marketing-essentials"),
    );

    expect(metadata.title).toBe("Astro Marketing: základy");
    expect(metadata.alternates).toEqual({
      canonical: "/cs/courses/astro-marketing-essentials",
      languages: {
        en: "/en/courses/astro-marketing-essentials",
        cs: "/cs/courses/astro-marketing-essentials",
      },
    });
  });
});
