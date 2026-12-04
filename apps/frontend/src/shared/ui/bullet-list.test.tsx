import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BulletList } from "./bullet-list";

describe("BulletList", () => {
  it("renders one list item per entry, in order", () => {
    render(<BulletList items={["Vídeos", "Plantillas"]} />);

    const items = screen.getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "Vídeos",
      "Plantillas",
    ]);
  });

  it("passes native props to the list", () => {
    render(<BulletList items={["Vídeos"]} aria-label="Incluye" />);

    expect(screen.getByRole("list", { name: "Incluye" })).toBeInTheDocument();
  });
});
