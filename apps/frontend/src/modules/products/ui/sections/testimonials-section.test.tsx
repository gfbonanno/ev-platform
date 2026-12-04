import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  TestimonialsSection,
  type TestimonialsSectionProps,
} from "./testimonials-section";

const props: TestimonialsSectionProps = {
  testimonials: [
    { quote: "It changed how I launch.", author: "Ana López", role: "Student", rating: 5 },
    { quote: "Very practical.", author: "Marta Ruiz", role: "Student", rating: 4 },
  ],
  labels: { title: "Testimonials", rating: "{rating} of {max} stars" },
};

describe("TestimonialsSection", () => {
  it("is a region named by its title", () => {
    render(<TestimonialsSection {...props} />);

    expect(
      screen.getByRole("region", { name: "Testimonials" }),
    ).toBeInTheDocument();
  });

  it("shows each quote with its author and role", () => {
    render(<TestimonialsSection {...props} />);

    const figures = screen.getAllByRole("figure");
    expect(figures).toHaveLength(2);
    const first = within(figures[0]);
    expect(
      first.getByText("It changed how I launch.").closest("blockquote"),
    ).not.toBeNull();
    expect(first.getByText("Ana López")).toBeInTheDocument();
    expect(first.getByText("Student")).toBeInTheDocument();
  });

  it("tells screen readers the rating in the current language", () => {
    render(<TestimonialsSection {...props} />);

    expect(
      screen.getByRole("img", { name: "5 of 5 stars" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "4 of 5 stars" })).toHaveTextContent(
      "★★★★☆",
    );
  });

  it("shows the author initials in the avatar", () => {
    render(<TestimonialsSection {...props} />);

    expect(screen.getByText("AL")).toHaveAttribute("aria-hidden", "true");
  });
});
