import { describe, expect, it } from "vitest";
import type { Product } from "../domain/product";
import type { ProductRepository } from "../domain/product-repository";
import { getProduct, listProductSlugs } from "./get-product";

const product: Product = {
  slug: "course-a",
  name: "Course A",
  badge: "Online course",
  lead: "One sentence about the course.",
  price: { amount: 100, currency: "EUR" },
  priceNote: "one payment",
  audience: {
    heading: { before: "If you ", emphasis: "want", after: " to learn." },
    items: ["For you"],
  },
  curriculum: [{ label: "Module 1", title: "Start", description: "Basics." }],
  testimonials: [{ quote: "Very good.", author: "Ana", role: "Student", rating: 5 }],
  purchase: { includes: ["Videos"], guarantee: "Guarantee" },
};

/** A fake repository: the use case depends on the port, not on real data. */
const repository: ProductRepository = {
  findBySlug: async (slug, locale) =>
    slug === product.slug && locale === "en" ? product : null,
  listSlugs: async () => [product.slug],
};

describe("getProduct", () => {
  it("returns the product with that slug in that language", async () => {
    await expect(getProduct(repository, "course-a", "en")).resolves.toBe(
      product,
    );
  });

  it("asks the repository for the right language", async () => {
    await expect(getProduct(repository, "course-a", "cs")).resolves.toBeNull();
  });

  it("returns null when no product has that slug", async () => {
    await expect(getProduct(repository, "unknown", "en")).resolves.toBeNull();
  });
});

describe("listProductSlugs", () => {
  it("returns the slugs of all products", async () => {
    await expect(listProductSlugs(repository)).resolves.toEqual(["course-a"]);
  });
});
