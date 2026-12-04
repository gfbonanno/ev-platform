import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductHero, type ProductHeroProps } from "./product-hero";

const props: ProductHeroProps = {
  name: "Course A",
  badge: "Online course",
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

  it("shows the badge and the lead", () => {
    render(<ProductHero {...props} />);

    expect(screen.getByText("Online course")).toBeInTheDocument();
    expect(screen.getByText("Learn at your own pace.")).toBeInTheDocument();
  });

  it("links the call to action, with the price, to the purchase section", () => {
    render(<ProductHero {...props} />);

    expect(
      screen.getByRole("link", { name: "I want the course · €197" }),
    ).toHaveAttribute("href", "#buy");
  });
});
