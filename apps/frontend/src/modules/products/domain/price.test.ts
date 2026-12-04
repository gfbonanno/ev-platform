import { describe, expect, it } from "vitest";
import { formatPrice } from "./price";

// Intl puts a non-breaking space (U+00A0) before the symbol, so the amount
// and "€" never wrap onto two lines.
const NBSP = " ";

describe("formatPrice", () => {
  it("formats euros the Spanish way", () => {
    expect(formatPrice({ amount: 197, currency: "EUR" })).toBe(`197${NBSP}€`);
  });

  it("shows cents only when the amount has them", () => {
    expect(formatPrice({ amount: 1490.5, currency: "EUR" })).toBe(
      `1490,50${NBSP}€`,
    );
  });

  it("groups thousands", () => {
    expect(formatPrice({ amount: 12000, currency: "EUR" })).toBe(
      `12.000${NBSP}€`,
    );
  });

  it("shows a placeholder while the price is not decided", () => {
    expect(formatPrice(null)).toBe("[Precio]");
  });
});
