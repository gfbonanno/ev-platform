import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductHero, type ProductHeroProps } from "./product-hero";

const props: ProductHeroProps = {
  name: "Course A",
  lead: "Learn at your own pace.",
  priceLabel: "€197",
  ctaLabel: "I want the course",
};

describe("ProductHero", () => {
  it("shows the product name as the main heading", () => {
    render(<ProductHero {...props} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Course A" }),
    ).toBeInTheDocument();
  });

  it("shows the lead and no label above the heading", () => {
    render(<ProductHero {...props} />);

    expect(screen.getByText("Learn at your own pace.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 }).previousElementSibling).toBeNull();
  });

  it("links the call to action, with the price, to the purchase section", () => {
    render(<ProductHero {...props} />);

    expect(
      screen.getByRole("link", { name: "I want the course · €197" }),
    ).toHaveAttribute("href", "#buy");
  });
});
