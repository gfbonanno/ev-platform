import { describe, expect, it } from "vitest";
import { isInstagramProfile } from "./instagram";

describe("isInstagramProfile", () => {
  it.each([
    "@ada.lovelace",
    "ada_lovelace",
    " @ada ",
    "instagram.com/ada.lovelace",
    "https://www.instagram.com/ada.lovelace/",
    "https://instagram.com/ada?igsh=abc123",
  ])("accepts %s", (value) => {
    expect(isInstagramProfile(value)).toBe(true);
  });

  it.each([
    "",
    "@",
    "ada lovelace",
    "@ada!",
    "a".repeat(31),
    "https://facebook.com/ada",
    "https://instagram.com/",
    "https://instagram.com/ada/posts/123",
  ])("rejects %j", (value) => {
    expect(isInstagramProfile(value)).toBe(false);
  });
});
