import { describe, expect, it } from "vitest";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALES,
  localeSettings,
  localizedPath,
  switchLocale,
} from "./locale";

describe("locales", () => {
  it("supports English and Czech, with English as the default", () => {
    expect(LOCALES).toEqual(["en", "cs"]);
    expect(DEFAULT_LOCALE).toBe("en");
  });

  it("recognizes only supported locales", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("cs")).toBe(true);
    expect(isLocale("es")).toBe(false);
  });

  it("has the formats each locale needs", () => {
    expect(localeSettings.cs).toEqual({
      intl: "cs-CZ",
      openGraph: "cs_CZ",
      name: "Čeština",
    });
  });
});

describe("localizedPath", () => {
  it("puts the locale in front of a path", () => {
    expect(localizedPath("cs", "/courses/curso-a")).toBe("/cs/courses/curso-a");
  });

  it("returns the locale home for the root path", () => {
    expect(localizedPath("en", "/")).toBe("/en");
  });
});

describe("switchLocale", () => {
  it("replaces the locale of a localized path", () => {
    expect(switchLocale("/en/courses/curso-a/", "cs")).toBe(
      "/cs/courses/curso-a/",
    );
  });

  it("switches the locale home", () => {
    expect(switchLocale("/cs/", "en")).toBe("/en/");
    expect(switchLocale("/cs", "en")).toBe("/en");
  });

  it("adds the locale when the path has none", () => {
    expect(switchLocale("/", "cs")).toBe("/cs/");
  });
});
