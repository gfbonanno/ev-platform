import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PushBackEdge } from "./push-back-edge";

describe("PushBackEdge", () => {
  it("is a link to the page under the card, named for screen readers", () => {
    render(<PushBackEdge href="/en" label="Back to the home page" />);

    expect(
      screen.getByRole("link", { name: "Back to the home page" }),
    ).toHaveAttribute("href", "/en");
  });
});
