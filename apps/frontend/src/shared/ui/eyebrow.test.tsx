import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Eyebrow } from "./eyebrow";

describe("Eyebrow", () => {
  it("renders a short uppercase label in the accent color", () => {
    render(<Eyebrow>Para quién es</Eyebrow>);

    expect(screen.getByText("Para quién es")).toHaveClass(
      "uppercase",
      "text-accent-600",
    );
  });

  it("lets a caller change the color", () => {
    render(<Eyebrow className="text-brand-600">Módulo 1</Eyebrow>);

    const eyebrow = screen.getByText("Módulo 1");
    expect(eyebrow).toHaveClass("text-brand-600");
    expect(eyebrow).not.toHaveClass("text-accent-600");
  });
});
