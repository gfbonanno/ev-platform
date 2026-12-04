import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MAIN_CONTENT_ID, SkipLink } from "./skip-link";

describe("SkipLink", () => {
  it("lets keyboard users jump over the header to the main content", () => {
    render(<SkipLink label="Skip to content" />);

    expect(
      screen.getByRole("link", { name: "Skip to content" }),
    ).toHaveAttribute("href", `#${MAIN_CONTENT_ID}`);
  });

  it("is hidden until it gets keyboard focus", () => {
    render(<SkipLink label="Skip to content" />);

    expect(screen.getByRole("link")).toHaveClass("sr-only", "focus:not-sr-only");
  });
});
