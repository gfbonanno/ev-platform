import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AudienceSection } from "./audience-section";

const audience = {
  heading: { before: "Si lanzas sin saber ", emphasis: "cuándo", after: "." },
  items: ["Emprendedoras", "Equipos de marketing"],
};

describe("AudienceSection", () => {
  it("is a region named by its heading", () => {
    render(<AudienceSection audience={audience} />);

    expect(
      screen.getByRole("region", { name: "Si lanzas sin saber cuándo." }),
    ).toBeInTheDocument();
  });

  it("emphasizes one part of the heading", () => {
    render(<AudienceSection audience={audience} />);

    const heading = screen.getByRole("heading", { level: 2 });
    expect(within(heading).getByText("cuándo").tagName).toBe("EM");
  });

  it("shows the eyebrow and lists who the product is for", () => {
    render(<AudienceSection audience={audience} />);

    expect(screen.getByText("Para quién es")).toBeInTheDocument();
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(["Emprendedoras", "Equipos de marketing"]);
  });
});
