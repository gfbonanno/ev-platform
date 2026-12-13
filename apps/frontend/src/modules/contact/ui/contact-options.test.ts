import { describe, expect, it } from "vitest";
import { countryOptions, languageOptions } from "./contact-options";

describe("countryOptions", () => {
  it("names each country in the page language", () => {
    const english = countryOptions("en");
    const czech = countryOptions("cs");

    expect(english).toHaveLength(249);
    expect(english).toContainEqual({ value: "CZ", label: "Czechia" });
    expect(czech).toContainEqual({ value: "CZ", label: "Česko" });
  });

  it("sorts the countries by name in that language", () => {
    const labels = countryOptions("cs").map((option) => option.label);

    expect(labels).toEqual(
      [...labels].sort((a, b) => a.localeCompare(b, "cs-CZ")),
    );
  });
});

describe("languageOptions", () => {
  it("offers the languages of the site, each in its own language", () => {
    expect(languageOptions()).toEqual([
      { value: "en", label: "English" },
      { value: "cs", label: "Čeština" },
    ]);
  });
});
