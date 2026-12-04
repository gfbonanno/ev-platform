import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "./site-header";

describe("SiteHeader", () => {
  it("is the page banner", () => {
    render(<SiteHeader homeHref="/en" />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("has a logo that links to the home page of the language", () => {
    render(<SiteHeader homeHref="/cs" />);

    const logo = within(screen.getByRole("banner")).getByRole("link", {
      name: "Emily-Viktoria",
    });
    expect(logo).toHaveAttribute("href", "/cs");
  });

  it("shows the action that the page gives it", () => {
    render(
      <SiteHeader homeHref="/en" action={<a href="#buy">Buy the course</a>} />,
    );

    expect(
      within(screen.getByRole("banner")).getByRole("link", {
        name: "Buy the course",
      }),
    ).toHaveAttribute("href", "#buy");
  });
});
