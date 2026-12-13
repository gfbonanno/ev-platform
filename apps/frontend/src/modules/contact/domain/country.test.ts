import { describe, expect, it } from "vitest";
import { COUNTRY_CODES, isCountryCode } from "./country";

describe("country codes", () => {
  it("lists each ISO 3166-1 alpha-2 code once", () => {
    expect(COUNTRY_CODES).toHaveLength(249);
    expect(new Set(COUNTRY_CODES).size).toBe(COUNTRY_CODES.length);
  });

  it("accepts a known code and rejects others", () => {
    expect(isCountryCode("CZ")).toBe(true);
    expect(isCountryCode("cz")).toBe(false);
    expect(isCountryCode("XX")).toBe(false);
  });
});
