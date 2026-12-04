import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getDictionary } from "@/modules/i18n";
import { NotFoundView, type NotFoundMessage } from "@/modules/site";
import { metadata } from "./global-not-found";

// GlobalNotFound renders its own <html>, which jsdom cannot mount inside a
// test container. So the test renders the view it shows, with its messages.
const english: NotFoundMessage = {
  locale: "en",
  texts: getDictionary("en").notFound,
  homeHref: "/en",
};
const czech: NotFoundMessage = {
  locale: "cs",
  texts: getDictionary("cs").notFound,
  homeHref: "/cs",
};

describe("Global not found page", () => {
  it("tells the visitor in English that the page does not exist", () => {
    render(<NotFoundView messages={[english, czech]} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "We cannot find this page" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Error 404")).toBeInTheDocument();
  });

  it("also tells it in Czech, marked as Czech", () => {
    render(<NotFoundView messages={[english, czech]} />);

    const heading = screen.getByRole("heading", {
      level: 2,
      name: "Tuto stránku nemůžeme najít",
    });
    expect(heading.closest("[lang]")).toHaveAttribute("lang", "cs");
  });

  it("offers a way back to each home page", () => {
    render(<NotFoundView messages={[english, czech]} />);

    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/en",
    );
    expect(screen.getByRole("link", { name: "Zpět na úvod" })).toHaveAttribute(
      "href",
      "/cs",
    );
  });

  it("has an English title", () => {
    expect(metadata.title).toBe("Page not found");
  });
});
