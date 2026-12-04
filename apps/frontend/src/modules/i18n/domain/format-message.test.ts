import { describe, expect, it } from "vitest";
import { formatMessage } from "./format-message";

describe("formatMessage", () => {
  it("fills placeholders with values", () => {
    expect(formatMessage("{rating} of {max} stars", { rating: 4, max: 5 })).toBe(
      "4 of 5 stars",
    );
  });

  it("keeps a placeholder that has no value, so the gap is visible", () => {
    expect(formatMessage("Hello {name}", {})).toBe("Hello {name}");
  });
});
