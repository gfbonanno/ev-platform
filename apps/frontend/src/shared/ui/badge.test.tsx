import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders its text", () => {
    render(<Badge>Plazas limitadas</Badge>);

    expect(screen.getByText("Plazas limitadas")).toBeInTheDocument();
  });

  it("uses the default tone", () => {
    render(<Badge>Nuevo</Badge>);

    expect(screen.getByText("Nuevo")).toHaveClass("bg-brand-200");
  });

  it("applies the gold tone", () => {
    render(<Badge tone="gold">Curso online</Badge>);

    expect(screen.getByText("Curso online")).toHaveClass("bg-sun-400");
  });

  it("applies the lavender tone", () => {
    render(<Badge tone="lavender">Edición</Badge>);

    expect(screen.getByText("Edición")).toHaveClass(
      "bg-surface-200",
      "text-accent-600",
    );
  });
});
