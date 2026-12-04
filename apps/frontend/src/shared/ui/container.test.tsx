import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container } from "./container";

describe("Container", () => {
  it("centers its content with the design max width", () => {
    render(<Container>Contenido</Container>);

    expect(screen.getByText("Contenido")).toHaveClass(
      "mx-auto",
      "max-w-[1160px]",
      "px-6",
    );
  });

  it("lets a caller narrow the width", () => {
    render(<Container className="max-w-[560px]">Compra</Container>);

    const container = screen.getByText("Compra");
    expect(container).toHaveClass("max-w-[560px]");
    expect(container).not.toHaveClass("max-w-[1160px]");
  });
});
