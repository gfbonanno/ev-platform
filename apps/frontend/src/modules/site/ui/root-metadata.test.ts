import { describe, expect, it } from "vitest";
import type { SiteConfig } from "../domain/site-config";
import { buildRootMetadata } from "./root-metadata";

const config: SiteConfig = {
  name: "Marca",
  description: "Descripción de la marca",
  url: new URL("https://example.test"),
  locale: "es_ES",
};

describe("buildRootMetadata", () => {
  const metadata = buildRootMetadata(config);

  it("uses the site name as default title and as title suffix", () => {
    expect(metadata.title).toEqual({ default: "Marca", template: "%s · Marca" });
  });

  it("sets the description", () => {
    expect(metadata.description).toBe("Descripción de la marca");
  });

  it("sets the base URL, so relative URLs become absolute", () => {
    expect(metadata.metadataBase).toEqual(new URL("https://example.test"));
  });

  it("sets the Open Graph data for link previews", () => {
    expect(metadata.openGraph).toEqual({
      type: "website",
      siteName: "Marca",
      locale: "es_ES",
      title: "Marca",
      description: "Descripción de la marca",
      url: "/",
    });
  });

  it("uses a large Twitter card", () => {
    expect(metadata.twitter).toEqual({ card: "summary_large_image" });
  });
});
