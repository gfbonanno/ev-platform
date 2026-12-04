import { describe, expect, it } from "vitest";
import type { Product } from "../domain/product";
import type { ProductRepository } from "../domain/product-repository";
import { getProduct, listProductSlugs } from "./get-product";

const product: Product = {
  slug: "curso-a",
  name: "Curso A",
  badge: "Curso online",
  lead: "Una frase sobre el curso.",
  price: { amount: 100, currency: "EUR" },
  priceNote: "pago único",
  audience: {
    heading: { before: "Si ", emphasis: "quieres", after: " aprender." },
    items: ["Para ti"],
  },
  curriculum: [{ label: "Módulo 1", title: "Inicio", description: "Base." }],
  testimonials: [{ quote: "Muy bien.", author: "Ana", role: "Alumna", rating: 5 }],
  purchase: { includes: ["Vídeos"], guarantee: "Garantía" },
};

/** A fake repository: the use case depends on the port, not on real data. */
const repository: ProductRepository = {
  findBySlug: async (slug) => (slug === product.slug ? product : null),
  listSlugs: async () => [product.slug],
};

describe("getProduct", () => {
  it("returns the product with that slug", async () => {
    await expect(getProduct(repository, "curso-a")).resolves.toBe(product);
  });

  it("returns null when no product has that slug", async () => {
    await expect(getProduct(repository, "no-existe")).resolves.toBeNull();
  });
});

describe("listProductSlugs", () => {
  it("returns the slugs of all products", async () => {
    await expect(listProductSlugs(repository)).resolves.toEqual(["curso-a"]);
  });
});
