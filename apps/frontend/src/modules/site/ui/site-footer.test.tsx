import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "./site-footer";

describe("SiteFooter", () => {
  it("is the page footer with the brand and the copyright", () => {
    render(<SiteFooter />);

    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("© 2026 Emily-Viktoria");
  });

  it("has a logo that links to the home page", () => {
    render(<SiteFooter />);

    expect(
      screen.getByRole("link", { name: "Emily-Viktoria" }),
    ).toHaveAttribute("href", "/");
  });
});
