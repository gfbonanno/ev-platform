import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "./site-header";

describe("SiteHeader", () => {
  it("is the page banner", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("banner")).toBeInTheDocument();
  });

  it("has a logo that links to the home page", () => {
    render(<SiteHeader />);

    const logo = within(screen.getByRole("banner")).getByRole("link", {
      name: "Emily-Viktoria",
    });
    expect(logo).toHaveAttribute("href", "/");
  });

  it("shows the action that the page gives it", () => {
    render(<SiteHeader action={<a href="#comprar">Comprar curso</a>} />);

    expect(
      within(screen.getByRole("banner")).getByRole("link", {
        name: "Comprar curso",
      }),
    ).toHaveAttribute("href", "#comprar");
  });
});
