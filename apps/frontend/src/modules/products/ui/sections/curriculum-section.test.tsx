import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  CurriculumSection,
  type CurriculumSectionProps,
} from "./curriculum-section";

const props: CurriculumSectionProps = {
  curriculum: [
    { label: "Module 1", title: "The chart", description: "Archetype and tone." },
    { label: "Module 2", title: "The client", description: "Motivations." },
  ],
  labels: { eyebrow: "Curriculum", title: "What you will work on" },
};

describe("CurriculumSection", () => {
  it("is a region named by its heading", () => {
    render(<CurriculumSection {...props} />);

    expect(
      screen.getByRole("region", { name: "What you will work on" }),
    ).toBeInTheDocument();
  });

  it("lists the modules in order", () => {
    render(<CurriculumSection {...props} />);

    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("The chart");
  });

  it("does not show a label above each module", () => {
    render(<CurriculumSection {...props} />);

    expect(screen.queryByText("Module 1")).not.toBeInTheDocument();
  });

  it("shows each module title as a heading with its description", () => {
    render(<CurriculumSection {...props} />);

    expect(
      screen.getByRole("heading", { level: 3, name: "The chart" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Archetype and tone.")).toBeInTheDocument();
  });
});
