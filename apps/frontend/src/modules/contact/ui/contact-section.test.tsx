import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CONTACT_ANCHOR } from "./contact-anchor";
import { ContactSection, type ContactSectionProps } from "./contact-section";

const texts: ContactSectionProps["texts"] = {
  eyebrow: "Contact us",
  title: "Questions about the course?",
  lead: "Our team will send you all the instructions.",
  name: "Name",
  email: "Email",
  message: "Message",
  send: "Send message",
  sending: "Sending…",
  sent: "Thank you! We will reply soon.",
  failed: "We could not send your message.",
};

describe("ContactSection", () => {
  it("is the region that the page buttons link to", () => {
    render(<ContactSection texts={texts} />);

    const region = screen.getByRole("region", { name: texts.title });
    expect(region).toHaveAttribute("id", CONTACT_ANCHOR);
    expect(CONTACT_ANCHOR).toBe("contact");
  });

  it("introduces the form", () => {
    render(<ContactSection texts={texts} />);

    expect(screen.getByText(texts.eyebrow)).toBeInTheDocument();
    expect(screen.getByText(texts.lead)).toBeInTheDocument();
  });

  it("sends the message through the module's gateway", async () => {
    render(<ContactSection texts={texts} />);

    fireEvent.change(screen.getByLabelText("Name"), {
      target: { value: "Ada" },
    });
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Message"), {
      target: { value: "How do I join?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));

    expect(await screen.findByRole("status")).toHaveTextContent(texts.sent);
  });
});
