import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DesignSystemPage, { metadata } from "./page";

describe("Design system page", () => {
  it("has a main heading", () => {
    render(<DesignSystemPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Design system" }),
    ).toBeInTheDocument();
  });

  it("shows each part of the design system in its own section", () => {
    render(<DesignSystemPage />);

    for (const name of [
      "Colors",
      "Typography",
      "Buttons",
      "Badges",
      "Section backgrounds",
    ]) {
      expect(screen.getByRole("region", { name })).toBeInTheDocument();
    }
  });

  it("shows every brand and accent color with its token name", () => {
    render(<DesignSystemPage />);

    const colors = screen.getByRole("region", { name: "Colors" });
    for (const token of ["brand-600", "accent-500", "sun-400", "ink"]) {
      expect(within(colors).getByText(token)).toBeInTheDocument();
    }
  });

  it("shows the three button variants", () => {
    render(<DesignSystemPage />);

    const buttons = screen.getByRole("region", { name: "Buttons" });
    for (const name of ["Primary", "Secondary", "Ghost"]) {
      expect(within(buttons).getByRole("button", { name })).toBeInTheDocument();
    }
  });

  it("is hidden from search engines", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
