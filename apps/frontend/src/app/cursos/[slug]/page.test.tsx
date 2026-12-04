import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CoursePage, { generateMetadata, generateStaticParams } from "./page";

// notFound() throws a special Next.js error. Here it throws a plain one, so
// the test can check that the page called it.
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

const paramsFor = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe("Course page", () => {
  it("builds one page per product at build time", async () => {
    await expect(generateStaticParams()).resolves.toEqual([
      { slug: "astro-marketing-esencial" },
    ]);
  });

  it("shows the product name as the main heading", async () => {
    render(await CoursePage(paramsFor("astro-marketing-esencial")));

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Astro Marketing Esencial",
      }),
    ).toBeInTheDocument();
  });

  it("returns the not found page for an unknown slug", async () => {
    await expect(CoursePage(paramsFor("no-existe"))).rejects.toThrow(
      "NOT_FOUND",
    );
  });

  it("uses the product name and lead in the metadata", async () => {
    const metadata = await generateMetadata(
      paramsFor("astro-marketing-esencial"),
    );

    expect(metadata.title).toBe("Astro Marketing Esencial");
    expect(metadata.description).toContain("carta de tu marca");
    expect(metadata.alternates).toEqual({
      canonical: "/cursos/astro-marketing-esencial",
    });
  });

  it("returns the not found page metadata for an unknown slug", async () => {
    await expect(generateMetadata(paramsFor("no-existe"))).rejects.toThrow(
      "NOT_FOUND",
    );
  });
});
