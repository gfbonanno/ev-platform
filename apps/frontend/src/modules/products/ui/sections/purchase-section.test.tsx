import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PurchaseSection, type PurchaseSectionProps } from "./purchase-section";

const props: PurchaseSectionProps = {
  price: { amount: 197, currency: "EUR" },
  priceNote: "pago único",
  purchase: {
    includes: ["Vídeos", "Plantillas"],
    guarantee: "Pago seguro con Stripe",
  },
};

describe("PurchaseSection", () => {
  it("is the #comprar region that the page buttons link to", () => {
    render(<PurchaseSection {...props} />);

    const region = screen.getByRole("region", { name: "Empieza hoy" });
    expect(region).toHaveAttribute("id", "comprar");
  });

  it("shows the price with its note", () => {
    render(<PurchaseSection {...props} />);

    // getByText turns the non-breaking space into a normal one before it
    // compares. getByRole names (below) keep it.
    expect(screen.getByText("197 €")).toBeInTheDocument();
    expect(screen.getByText("pago único")).toBeInTheDocument();
  });

  it("lists what the purchase includes", () => {
    render(<PurchaseSection {...props} />);

    const list = screen.getByRole("list", { name: "Incluye" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
  });

  it("links the pay button to the thank-you page until Stripe is ready", () => {
    render(<PurchaseSection {...props} />);

    expect(
      screen.getByRole("link", { name: "Pagar 197 €" }),
    ).toHaveAttribute("href", "/gracias");
  });

  it("shows the payment guarantee", () => {
    render(<PurchaseSection {...props} />);

    expect(screen.getByText("Pago seguro con Stripe")).toBeInTheDocument();
  });
});
