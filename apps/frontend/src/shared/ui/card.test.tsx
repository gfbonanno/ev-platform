import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card } from "./card";

describe("Card", () => {
  it("renders its content in a bordered white box", () => {
    render(<Card>Contenido</Card>);

    expect(screen.getByText("Contenido")).toHaveClass(
      "bg-surface-000",
      "border-line",
    );
  });

  it("renders as another element when asked, like a list item", () => {
    render(
      <ul>
        <Card as="li">Módulo</Card>
      </ul>,
    );

    expect(screen.getByRole("listitem")).toHaveTextContent("Módulo");
  });
});
