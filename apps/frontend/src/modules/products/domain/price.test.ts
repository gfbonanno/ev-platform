import { describe, expect, it } from "vitest";
import { formatPrice } from "./price";

// Intl puts a non-breaking space (U+00A0) before the symbol in Czech, so the
// amount and "€" never wrap onto two lines.
const NBSP = " ";

describe("formatPrice", () => {
  it("formats euros the English way", () => {
    expect(formatPrice({ amount: 197, currency: "EUR" }, "en-IE")).toBe("€197");
  });

  it("formats euros the Czech way", () => {
    expect(formatPrice({ amount: 197, currency: "EUR" }, "cs-CZ")).toBe(
      `197${NBSP}€`,
    );
  });

  it("shows cents only when the amount has them", () => {
    expect(formatPrice({ amount: 1490.5, currency: "EUR" }, "en-IE")).toBe(
      "€1,490.50",
    );
  });
});
