import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button, ButtonLink } from "./button";

describe("Button", () => {
  it("renders a button with its label", () => {
    render(<Button>Comprar curso</Button>);

    expect(
      screen.getByRole("button", { name: "Comprar curso" }),
    ).toBeInTheDocument();
  });

  it("is type button by default, so it does not submit forms", () => {
    render(<Button>Comprar</Button>);

    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("passes native props, like onClick and disabled", () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} aria-describedby="hint">
        Comprar
      </Button>,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole("button")).toHaveAttribute(
      "aria-describedby",
      "hint",
    );
  });

  it("uses the primary variant by default", () => {
    render(<Button>Comprar</Button>);

    expect(screen.getByRole("button")).toHaveClass("bg-brand-600");
  });

  it("applies the secondary variant", () => {
    render(<Button variant="secondary">Comprar</Button>);

    expect(screen.getByRole("button")).toHaveClass("border-ink");
  });

  it("applies the large size and the block width", () => {
    render(
      <Button size="lg" block>
        Comprar
      </Button>,
    );

    expect(screen.getByRole("button")).toHaveClass("py-[18px]", "w-full");
  });

  it("lets a caller className override a default style", () => {
    render(<Button className="bg-ink">Comprar</Button>);

    const button = screen.getByRole("button");
    expect(button).toHaveClass("bg-ink");
    expect(button).not.toHaveClass("bg-brand-600");
  });
});

describe("ButtonLink", () => {
  it("renders a link that looks like a button", () => {
    render(
      <ButtonLink href="#comprar" variant="secondary">
        Quiero el curso
      </ButtonLink>,
    );

    const link = screen.getByRole("link", { name: "Quiero el curso" });
    expect(link).toHaveAttribute("href", "#comprar");
    expect(link).toHaveClass("border-ink");
  });
});
