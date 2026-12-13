import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getDictionary } from "@/modules/i18n";
import { CONTACT_ANCHOR } from "./contact-anchor";
import { ContactSection } from "./contact-section";

const texts = getDictionary("en").contact;

describe("ContactSection", () => {
  it("is the region that the page buttons link to", () => {
    render(<ContactSection texts={texts} />);

    const region = screen.getByRole("region", { name: texts.title });
    expect(region).toHaveAttribute("id", CONTACT_ANCHOR);
    expect(CONTACT_ANCHOR).toBe("contact");
  });

  it("introduces the form", () => {
    render(<ContactSection texts={texts} />);

    expect(screen.getByText(texts.lead)).toBeInTheDocument();
  });

  it("sends the details through the module's gateway", async () => {
    render(<ContactSection texts={texts} />);

    const fields: [string, string][] = [
      [texts.name, "Ada"],
      [texts.surname, "Lovelace"],
      [texts.email, "ada@example.com"],
      [texts.instagram, "instagram.com/ada.lovelace"],
    ];
    for (const [name, value] of fields) {
      fireEvent.change(screen.getByRole("textbox", { name }), {
        target: { value },
      });
    }
    fireEvent.click(screen.getByRole("button", { name: texts.send }));

    expect(await screen.findByRole("status")).toHaveTextContent(texts.sent);
  });
});
