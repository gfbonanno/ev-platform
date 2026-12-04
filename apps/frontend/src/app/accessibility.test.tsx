import { render } from "@testing-library/react";
import axe from "axe-core";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import CoursePage from "./cursos/[slug]/page";
import DesignSystemPage from "./design-system/page";
import ThankYouPage from "./gracias/page";
import NotFound from "./not-found";
import Home from "./page";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

/**
 * Runs axe-core on a rendered page and returns the rule ids that fail.
 * jsdom does not render CSS, so color contrast is checked separately.
 */
async function axeViolations(page: ReactElement): Promise<string[]> {
  const { container } = render(page);
  const results = await axe.run(container, {
    rules: { "color-contrast": { enabled: false } },
  });
  return results.violations.map(
    (violation) => `${violation.id}: ${violation.help}`,
  );
}

describe("Accessibility", () => {
  it.each([
    ["home", () => <Home />],
    ["design system", () => <DesignSystemPage />],
    ["thank-you", () => <ThankYouPage />],
    ["not found", () => <NotFound />],
  ])("the %s page has no axe violations", async (_name, page) => {
    await expect(axeViolations(page())).resolves.toEqual([]);
  });

  it("the course landing has no axe violations", async () => {
    const page = await CoursePage({
      params: Promise.resolve({ slug: "astro-marketing-esencial" }),
    });

    await expect(axeViolations(page)).resolves.toEqual([]);
  });

  it.each([
    ["home", () => <Home />],
    ["thank-you", () => <ThankYouPage />],
    ["not found", () => <NotFound />],
  ])("the %s page main content is the skip link target", (_name, page) => {
    const { container } = render(page());

    expect(container.querySelector("main")).toHaveAttribute("id", "contenido");
  });

  it("the course landing main content is the skip link target", async () => {
    const page = await CoursePage({
      params: Promise.resolve({ slug: "astro-marketing-esencial" }),
    });
    const { container } = render(page);

    expect(container.querySelector("main")).toHaveAttribute("id", "contenido");
  });
});
