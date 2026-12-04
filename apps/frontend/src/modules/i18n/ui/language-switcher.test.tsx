import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LanguageSwitcher } from "./language-switcher";

vi.mock("next/navigation", () => ({
  usePathname: () => "/en/courses/curso-a/",
}));

describe("LanguageSwitcher", () => {
  it("is a navigation with the given label", () => {
    render(<LanguageSwitcher current="en" label="Language" />);

    expect(
      screen.getByRole("navigation", { name: "Language" }),
    ).toBeInTheDocument();
  });

  it("links to the same page in the other language", () => {
    render(<LanguageSwitcher current="en" label="Language" />);

    const czech = screen.getByRole("link", { name: "Čeština" });
    // next/link adds or removes the final slash from the trailingSlash
    // config, which tests do not load. So compare without it.
    expect(czech.getAttribute("href")?.replace(/\/$/, "")).toBe(
      "/cs/courses/curso-a",
    );
    expect(czech).toHaveAttribute("hreflang", "cs");
    expect(czech).toHaveAttribute("lang", "cs");
  });

  it("marks the current language", () => {
    render(<LanguageSwitcher current="en" label="Language" />);

    expect(screen.getByRole("link", { name: "English" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Čeština" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});
