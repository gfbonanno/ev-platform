import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DesignSystemPage, { metadata } from "./page";

describe("Design system page", () => {
  it("has a main heading", () => {
    render(<DesignSystemPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Sistema de diseño" }),
    ).toBeInTheDocument();
  });

  it("shows each part of the design system in its own section", () => {
    render(<DesignSystemPage />);

    for (const name of [
      "Colores",
      "Tipografía",
      "Botones",
      "Badges",
      "Fondos de sección",
    ]) {
      expect(screen.getByRole("region", { name })).toBeInTheDocument();
    }
  });

  it("shows every brand and accent color with its token name", () => {
    render(<DesignSystemPage />);

    const colors = screen.getByRole("region", { name: "Colores" });
    for (const token of ["brand-600", "accent-500", "sun-400", "ink"]) {
      expect(within(colors).getByText(token)).toBeInTheDocument();
    }
  });

  it("shows the three button variants", () => {
    render(<DesignSystemPage />);

    const buttons = screen.getByRole("region", { name: "Botones" });
    for (const name of ["Primario", "Secundario", "Ghost"]) {
      expect(
        within(buttons).getByRole("button", { name }),
      ).toBeInTheDocument();
    }
  });

  it("is hidden from search engines", () => {
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
