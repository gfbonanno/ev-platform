import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ThankYouPage, { generateMetadata } from "./page";

const paramsFor = (lang: string) => ({ params: Promise.resolve({ lang }) });

describe("Thank-you page", () => {
  it("welcomes the student", async () => {
    render(await ThankYouPage(paramsFor("en")));

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Welcome! Your place is booked.",
      }),
    ).toBeInTheDocument();
  });

  it("confirms the payment and tells what happens next", async () => {
    render(await ThankYouPage(paramsFor("en")));

    expect(screen.getByText("Payment completed")).toBeInTheDocument();
    expect(screen.getByText(/we have sent you an email/i)).toBeInTheDocument();
  });

  it("links back to the home page of the same language", async () => {
    render(await ThankYouPage(paramsFor("cs")));

    expect(screen.getByRole("link", { name: "Zpět na úvod" })).toHaveAttribute(
      "href",
      "/cs",
    );
  });

  it("has a localized title and is hidden from search engines", async () => {
    const metadata = await generateMetadata(paramsFor("cs"));

    expect(metadata.title).toBe("Platba dokončena");
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
