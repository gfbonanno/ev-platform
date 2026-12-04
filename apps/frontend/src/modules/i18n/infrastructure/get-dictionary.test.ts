import { describe, expect, it } from "vitest";
import { LOCALES } from "../domain/locale";
import { getDictionary } from "./get-dictionary";

/** All the key paths of a nested object, like "product.heroCta". */
function keyPaths(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) {
    return [prefix];
  }
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("getDictionary", () => {
  it("returns the English texts", () => {
    expect(getDictionary("en").skipLink).toBe("Skip to content");
  });

  it("returns the Czech texts", () => {
    expect(getDictionary("cs").skipLink).toBe("Přejít na obsah");
  });

  it("has the same keys in every language, so no text is missing", () => {
    expect(keyPaths(getDictionary("cs")).sort()).toEqual(
      keyPaths(getDictionary("en")).sort(),
    );
  });

  it("has no empty text", () => {
    for (const locale of LOCALES) {
      const empty = keyPaths(getDictionary(locale)).filter((path) => {
        const text = path
          .split(".")
          .reduce<unknown>(
            (node, key) =>
              typeof node === "object" && node !== null
                ? Object.getOwnPropertyDescriptor(node, key)?.value
                : undefined,
            getDictionary(locale),
          );
        return typeof text === "string" && text.trim() === "";
      });
      expect(empty).toEqual([]);
    }
  });
});
