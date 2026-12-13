import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getDictionary } from "@/modules/i18n";
import { CONTACT_ANCHOR } from "./contact-anchor";
import { ContactSection } from "./contact-section";

const texts = getDictionary("en").contact;

describe("ContactSection", () => {
  it("is the region that the page buttons link to", () => {
    render(<ContactSection locale="en" texts={texts} />);

    const region = screen.getByRole("region", { name: texts.title });
    expect(region).toHaveAttribute("id", CONTACT_ANCHOR);
    expect(CONTACT_ANCHOR).toBe("contact");
  });

  it("introduces the form", () => {
    render(<ContactSection locale="en" texts={texts} />);

    expect(screen.getByText(texts.lead)).toBeInTheDocument();
  });

  it("selects the page language for the reply", () => {
    render(<ContactSection locale="cs" texts={getDictionary("cs").contact} />);

    expect(
      screen.getByRole("combobox", { name: getDictionary("cs").contact.language }),
    ).toHaveValue("cs");
  });

  it("sends the details through the module's gateway", async () => {
    render(<ContactSection locale="en" texts={texts} />);

    const fields: [string, string][] = [
      [texts.name, "Ada"],
      [texts.surname, "Lovelace"],
      [texts.email, "ada@example.com"],
      [texts.country, "CZ"],
      [texts.birthDate, "1990-05-31"],
    ];
    for (const [label, value] of fields) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.click(screen.getByRole("button", { name: texts.send }));

    expect(await screen.findByRole("status")).toHaveTextContent(texts.sent);
  });
});
