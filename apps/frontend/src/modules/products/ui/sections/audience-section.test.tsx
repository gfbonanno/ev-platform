import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AudienceSection, type AudienceSectionProps } from "./audience-section";

const props: AudienceSectionProps = {
  audience: {
    heading: { before: "If you launch without knowing ", emphasis: "when", after: "." },
    items: ["Entrepreneurs", "Marketing teams"],
  },
  eyebrow: "Who it is for",
};

describe("AudienceSection", () => {
  it("is a region named by its heading", () => {
    render(<AudienceSection {...props} />);

    expect(
      screen.getByRole("region", { name: "If you launch without knowing when." }),
    ).toBeInTheDocument();
  });

  it("emphasizes one part of the heading", () => {
    render(<AudienceSection {...props} />);

    const heading = screen.getByRole("heading", { level: 2 });
    expect(within(heading).getByText("when").tagName).toBe("EM");
  });

  it("shows the eyebrow and lists who the product is for", () => {
    render(<AudienceSection {...props} />);

    expect(screen.getByText("Who it is for")).toBeInTheDocument();
    expect(
      screen.getAllByRole("listitem").map((item) => item.textContent),
    ).toEqual(["Entrepreneurs", "Marketing teams"]);
  });
});
