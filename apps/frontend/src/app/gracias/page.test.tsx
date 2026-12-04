import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ThankYouPage, { metadata } from "./page";

describe("Thank-you page", () => {
  it("welcomes the student", () => {
    render(<ThankYouPage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "¡Bienvenida! Ya tienes tu plaza.",
      }),
    ).toBeInTheDocument();
  });

  it("confirms the payment and tells what happens next", () => {
    render(<ThankYouPage />);

    expect(screen.getByText("Pago completado")).toBeInTheDocument();
    expect(screen.getByText(/te hemos enviado un email/i)).toBeInTheDocument();
  });

  it("links back to the home page", () => {
    render(<ThankYouPage />);

    expect(
      screen.getByRole("link", { name: "Volver al inicio" }),
    ).toHaveAttribute("href", "/");
  });

  it("has its own title and is hidden from search engines", () => {
    expect(metadata.title).toBe("Pago completado");
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
