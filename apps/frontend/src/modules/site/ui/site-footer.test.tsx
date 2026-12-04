import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SiteFooter, type SiteFooterProps } from "./site-footer";

vi.mock("next/navigation", () => ({ usePathname: () => "/cs/" }));

const props: SiteFooterProps = {
  locale: "cs",
  homeHref: "/cs",
  legal: "Právní upozornění · Ochrana soukromí",
  languageLabel: "Jazyk",
};

describe("SiteFooter", () => {
  it("is the page footer with the brand, the copyright and the legal texts", () => {
    render(<SiteFooter {...props} />);

    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "© 2026 Emily-Viktoria · Právní upozornění · Ochrana soukromí",
    );
  });

  it("has a logo that links to the home page of the language", () => {
    render(<SiteFooter {...props} />);

    expect(
      screen.getByRole("link", { name: "Emily-Viktoria" }),
    ).toHaveAttribute("href", "/cs");
  });

  it("has the language switcher", () => {
    render(<SiteFooter {...props} />);

    expect(screen.getByRole("navigation", { name: "Jazyk" })).toBeInTheDocument();
  });
});
