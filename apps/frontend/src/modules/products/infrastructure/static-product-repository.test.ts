import { describe, expect, it } from "vitest";
import { staticProductRepository } from "./static-product-repository";

describe("staticProductRepository", () => {
  it("finds Astro Marketing Esencial by its slug", async () => {
    const product = await staticProductRepository.findBySlug(
      "astro-marketing-esencial",
    );

    expect(product?.name).toBe("Astro Marketing Esencial");
  });

  it("returns null for an unknown slug", async () => {
    await expect(
      staticProductRepository.findBySlug("no-existe"),
    ).resolves.toBeNull();
  });

  it("lists the slugs of all products", async () => {
    await expect(staticProductRepository.listSlugs()).resolves.toEqual([
      "astro-marketing-esencial",
    ]);
  });

  it("has the content the landing needs", async () => {
    const product = await staticProductRepository.findBySlug(
      "astro-marketing-esencial",
    );

    expect(product?.curriculum).toHaveLength(3);
    expect(product?.audience.items.length).toBeGreaterThan(0);
    expect(product?.testimonials.length).toBeGreaterThan(0);
    expect(product?.purchase.includes.length).toBeGreaterThan(0);
  });
});
