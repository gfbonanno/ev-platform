import { describe, expect, it } from "vitest";
import { LOCALES } from "@/modules/i18n";
import { staticProductRepository } from "./static-product-repository";

const SLUG = "astro-marketing-essentials";

describe("staticProductRepository", () => {
  it("finds the course in English by its slug", async () => {
    const product = await staticProductRepository.findBySlug(SLUG, "en");

    expect(product?.name).toBe("Astro Marketing Essentials");
    expect(product?.priceNote).toBe("one payment");
  });

  it("finds the same course in Czech", async () => {
    const product = await staticProductRepository.findBySlug(SLUG, "cs");

    expect(product?.slug).toBe(SLUG);
    expect(product?.priceNote).toBe("jednorázová platba");
  });

  it("returns null for an unknown slug", async () => {
    await expect(
      staticProductRepository.findBySlug("unknown", "en"),
    ).resolves.toBeNull();
  });

  it("lists the slugs of all products", async () => {
    await expect(staticProductRepository.listSlugs()).resolves.toEqual([SLUG]);
  });

  it("has the content the landing needs, in both languages", async () => {
    for (const locale of LOCALES) {
      const product = await staticProductRepository.findBySlug(SLUG, locale);

      expect(product?.curriculum).toHaveLength(3);
      expect(product?.audience.items).toHaveLength(3);
      expect(product?.testimonials).toHaveLength(2);
      expect(product?.purchase.includes).toHaveLength(4);
    }
  });

  it("has the same price in every language", async () => {
    const english = await staticProductRepository.findBySlug(SLUG, "en");
    const czech = await staticProductRepository.findBySlug(SLUG, "cs");

    expect(czech?.price).toEqual(english?.price);
  });
});
