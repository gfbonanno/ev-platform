import { describe, expect, it } from "vitest";
import type { SiteConfig } from "../domain/site-config";
import { buildRootMetadata } from "./root-metadata";

const config: SiteConfig = {
  name: "Brand",
  url: new URL("https://example.test"),
};

describe("buildRootMetadata", () => {
  const metadata = buildRootMetadata(config, {
    locale: "cs",
    description: "Popis značky",
  });

  it("uses the site name as default title and as title suffix", () => {
    expect(metadata.title).toEqual({ default: "Brand", template: "%s · Brand" });
  });

  it("sets the description in the language of the page", () => {
    expect(metadata.description).toBe("Popis značky");
  });

  it("sets the base URL, so relative URLs become absolute", () => {
    expect(metadata.metadataBase).toEqual(new URL("https://example.test"));
  });

  it("links the home page of every language", () => {
    expect(metadata.alternates).toEqual({
      canonical: "/cs",
      languages: { en: "/en", cs: "/cs" },
    });
  });

  it("sets the Open Graph data for link previews", () => {
    expect(metadata.openGraph).toEqual({
      type: "website",
      siteName: "Brand",
      locale: "cs_CZ",
      title: "Brand",
      description: "Popis značky",
      url: "/cs",
    });
  });

  it("uses a large Twitter card", () => {
    expect(metadata.twitter).toEqual({ card: "summary_large_image" });
  });
});
