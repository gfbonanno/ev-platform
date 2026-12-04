import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Section } from "./section";

describe("Section", () => {
  it("renders a section landmark when it has a label", () => {
    render(<Section aria-label="Programa">Módulos</Section>);

    expect(screen.getByRole("region", { name: "Programa" })).toHaveTextContent(
      "Módulos",
    );
  });

  it("has a plain white background by default", () => {
    render(<Section aria-label="Contenido">x</Section>);

    expect(screen.getByRole("region")).toHaveClass("bg-surface-000");
  });

  it("applies a background that blends into the next section", () => {
    render(
      <Section aria-label="Programa" background="cream">
        x
      </Section>,
    );

    expect(screen.getByRole("region")).toHaveClass("bg-surface-100");
  });

  it("passes native props, like the id for page anchors", () => {
    render(
      <Section aria-label="Comprar" id="comprar">
        x
      </Section>,
    );

    expect(screen.getByRole("region")).toHaveAttribute("id", "comprar");
  });
});
