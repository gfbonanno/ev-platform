import { describe, expect, it } from "vitest";
import { loadSiteConfig } from "./load-site-config";

describe("loadSiteConfig", () => {
  it("reads the public site URL from SITE_URL", () => {
    const config = loadSiteConfig({ SITE_URL: "https://emilyviktoria.com" });

    expect(config.url).toEqual(new URL("https://emilyviktoria.com"));
  });

  it("falls back to the local dev server when SITE_URL is not set", () => {
    const config = loadSiteConfig({});

    expect(config.url).toEqual(new URL("http://localhost:3000"));
  });

  it("fails fast when SITE_URL is not a valid URL", () => {
    expect(() => loadSiteConfig({ SITE_URL: "not a url" })).toThrow(
      "SITE_URL",
    );
  });

  it("has the brand name, description and locale", () => {
    const config = loadSiteConfig({});

    expect(config.name).toBe("Emily-Viktoria");
    expect(config.description).toContain("astrología");
    expect(config.locale).toBe("es_ES");
  });
});
