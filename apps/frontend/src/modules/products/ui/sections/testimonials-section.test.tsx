import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TestimonialsSection } from "./testimonials-section";

const testimonials = [
  { quote: "Me cambió la forma de lanzar.", author: "Ana López", role: "Alumna", rating: 5 },
  { quote: "Muy práctico.", author: "Marta Ruiz", role: "Alumna", rating: 4 },
];

describe("TestimonialsSection", () => {
  it("is a region named Testimonios", () => {
    render(<TestimonialsSection testimonials={testimonials} />);

    expect(
      screen.getByRole("region", { name: "Testimonios" }),
    ).toBeInTheDocument();
  });

  it("shows each quote with its author and role", () => {
    render(<TestimonialsSection testimonials={testimonials} />);

    const figures = screen.getAllByRole("figure");
    expect(figures).toHaveLength(2);
    const first = within(figures[0]);
    expect(first.getByText("Me cambió la forma de lanzar.").closest("blockquote")).not.toBeNull();
    expect(first.getByText("Ana López")).toBeInTheDocument();
    expect(first.getByText("Alumna")).toBeInTheDocument();
  });

  it("tells screen readers the rating", () => {
    render(<TestimonialsSection testimonials={testimonials} />);

    expect(
      screen.getByRole("img", { name: "5 de 5 estrellas" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "4 de 5 estrellas" }),
    ).toHaveTextContent("★★★★☆");
  });

  it("shows the author initials in the avatar", () => {
    render(<TestimonialsSection testimonials={testimonials} />);

    expect(screen.getByText("AL")).toHaveAttribute("aria-hidden", "true");
  });
});
