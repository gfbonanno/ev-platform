import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PagePushedIn, PagePushedOver, PUSH_FORWARD } from "./page-push";

describe("page push", () => {
  it("names the transition type that the CSS animates", () => {
    expect(PUSH_FORWARD).toBe("push-forward");
  });

  it("renders the page that is covered unchanged", () => {
    render(
      <PagePushedOver>
        <p>Home</p>
      </PagePushedOver>,
    );

    expect(screen.getByText("Home")).toBeInTheDocument();
  });

  it("renders the page that covers unchanged", () => {
    render(
      <PagePushedIn>
        <p>Course</p>
      </PagePushedIn>,
    );

    expect(screen.getByText("Course")).toBeInTheDocument();
  });
});
