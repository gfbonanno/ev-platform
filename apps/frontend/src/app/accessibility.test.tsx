import { render } from "@testing-library/react";
import axe from "axe-core";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { getDictionary } from "@/modules/i18n";
import { NotFoundView } from "@/modules/site";
import CoursePage from "./[lang]/courses/[slug]/page";
import DesignSystemPage from "./[lang]/design-system/page";
import Home from "./[lang]/page";
import ThankYouPage from "./[lang]/thank-you/page";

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

const pages: [string, () => Promise<ReactElement>][] = [
  ["home", () => Home({ params: Promise.resolve({ lang: "en" }) })],
  ["Czech home", () => Home({ params: Promise.resolve({ lang: "cs" }) })],
  [
    "course landing",
    () =>
      CoursePage({
        params: Promise.resolve({ lang: "en", slug: "astro-marketing-essentials" }),
      }),
  ],
  [
    "Czech course landing",
    () =>
      CoursePage({
        params: Promise.resolve({ lang: "cs", slug: "astro-marketing-essentials" }),
      }),
  ],
  ["thank-you", () => ThankYouPage({ params: Promise.resolve({ lang: "en" }) })],
  ["design system", async () => <DesignSystemPage />],
  [
    "not found",
    async () => (
      <NotFoundView
        messages={[
          { locale: "en", texts: getDictionary("en").notFound, homeHref: "/en" },
          { locale: "cs", texts: getDictionary("cs").notFound, homeHref: "/cs" },
        ]}
      />
    ),
  ],
];

describe("Accessibility", () => {
  it.each(pages)("the %s page has no axe violations", async (_name, page) => {
    await expect(axeViolations(await page())).resolves.toEqual([]);
  });

  it.each(pages.filter(([name]) => name !== "design system"))(
    "the %s page main content is the skip link target",
    async (_name, page) => {
      const { container } = render(await page());

      expect(container.querySelector("main")).toHaveAttribute("id", "content");
    },
  );
});
