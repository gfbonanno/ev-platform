import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PurchaseSection, type PurchaseSectionProps } from "./purchase-section";

const props: PurchaseSectionProps = {
  priceLabel: "€197",
  priceNote: "one payment",
  purchase: {
    includes: ["Videos", "Templates"],
    guarantee: "Secure payment with Stripe",
  },
  payHref: "/en/thank-you",
  labels: { eyebrow: "Start today", includes: "Includes", pay: "Pay {price}" },
};

describe("PurchaseSection", () => {
  it("is the #buy region that the page buttons link to", () => {
    render(<PurchaseSection {...props} />);

    const region = screen.getByRole("region", { name: "Start today" });
    expect(region).toHaveAttribute("id", "buy");
  });

  it("shows the price with its note", () => {
    render(<PurchaseSection {...props} />);

    expect(screen.getByText("€197")).toBeInTheDocument();
    expect(screen.getByText("one payment")).toBeInTheDocument();
  });

  it("lists what the purchase includes", () => {
    render(<PurchaseSection {...props} />);

    const list = screen.getByRole("list", { name: "Includes" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });

  it("puts the price in the pay button and links it to payHref", () => {
    render(<PurchaseSection {...props} />);

    expect(screen.getByRole("link", { name: "Pay €197" })).toHaveAttribute(
      "href",
      "/en/thank-you",
    );
  });

  it("shows the payment guarantee", () => {
    render(<PurchaseSection {...props} />);

    expect(screen.getByText("Secure payment with Stripe")).toBeInTheDocument();
  });
});
