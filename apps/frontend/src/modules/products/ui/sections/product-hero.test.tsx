import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductHero } from "./product-hero";

const props = {
  name: "Curso A",
  badge: "Curso online",
  lead: "Aprende a tu ritmo.",
  price: null,
};

describe("ProductHero", () => {
  it("shows the product name as the main heading", () => {
    render(<ProductHero {...props} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Curso A" }),
    ).toBeInTheDocument();
  });

  it("shows the badge and the lead", () => {
    render(<ProductHero {...props} />);

    expect(screen.getByText("Curso online")).toBeInTheDocument();
    expect(screen.getByText("Aprende a tu ritmo.")).toBeInTheDocument();
  });

  it("links the call to action to the purchase section", () => {
    render(<ProductHero {...props} />);

    expect(
      screen.getByRole("link", { name: "Quiero el curso · [Precio]" }),
    ).toHaveAttribute("href", "#comprar");
  });

  it("shows the formatted price in the call to action", () => {
    render(
      <ProductHero {...props} price={{ amount: 197, currency: "EUR" }} />,
    );

    // formatPrice() puts a non-breaking space (U+00A0) before "€".
    expect(
      screen.getByRole("link", { name: "Quiero el curso · 197 €" }),
    ).toBeInTheDocument();
  });
});
