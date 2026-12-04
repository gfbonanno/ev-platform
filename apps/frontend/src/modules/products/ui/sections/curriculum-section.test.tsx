import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CurriculumSection } from "./curriculum-section";

const curriculum = [
  { label: "Módulo 1", title: "La carta", description: "Arquetipo y tono." },
  { label: "Módulo 2", title: "El cliente", description: "Motivaciones." },
];

describe("CurriculumSection", () => {
  it("is a region named by its heading", () => {
    render(<CurriculumSection curriculum={curriculum} />);

    expect(
      screen.getByRole("region", { name: "Qué vas a trabajar" }),
    ).toBeInTheDocument();
  });

  it("lists the modules in order", () => {
    render(<CurriculumSection curriculum={curriculum} />);

    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("Módulo 1");
  });

  it("shows each module title as a heading with its description", () => {
    render(<CurriculumSection curriculum={curriculum} />);

    expect(
      screen.getByRole("heading", { level: 3, name: "La carta" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Arquetipo y tono.")).toBeInTheDocument();
  });
});
