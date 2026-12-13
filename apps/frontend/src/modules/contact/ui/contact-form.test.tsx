import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ContactRequest } from "../domain/contact-request";
import { ContactForm, type ContactFormTexts } from "./contact-form";

const texts: ContactFormTexts = {
  name: "Name",
  email: "Email",
  message: "Message",
  send: "Send message",
  sending: "Sending…",
  sent: "Thank you! We will reply soon.",
  failed: "We could not send your message.",
};

const request: ContactRequest = {
  name: "Ada",
  email: "ada@example.com",
  message: "How do I join?",
};

function fillAndSubmit() {
  fireEvent.change(screen.getByLabelText("Name"), {
    target: { value: request.name },
  });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: request.email },
  });
  fireEvent.change(screen.getByLabelText("Message"), {
    target: { value: request.message },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
}

describe("ContactForm", () => {
  it("asks for a name, an email address and a message", () => {
    render(<ContactForm texts={texts} onSend={vi.fn()} />);

    expect(screen.getByRole("textbox", { name: "Name" })).toBeRequired();
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email).toBeRequired();
    expect(email).toHaveAttribute("type", "email");
    expect(screen.getByRole("textbox", { name: "Message" })).toBeRequired();
  });

  it("sends what the visitor wrote and then thanks them", async () => {
    const onSend = vi.fn().mockResolvedValue(undefined);
    render(<ContactForm texts={texts} onSend={onSend} />);

    fillAndSubmit();

    expect(await screen.findByRole("status")).toHaveTextContent(texts.sent);
    expect(onSend).toHaveBeenCalledWith(request);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("disables the button while the message is on its way", async () => {
    render(
      <ContactForm texts={texts} onSend={() => new Promise<void>(() => {})} />,
    );

    fillAndSubmit();

    expect(
      await screen.findByRole("button", { name: "Sending…" }),
    ).toBeDisabled();
  });

  it("shows an error and keeps the form when the message fails", async () => {
    const onSend = vi.fn().mockRejectedValue(new Error("offline"));
    render(<ContactForm texts={texts} onSend={onSend} />);

    fillAndSubmit();

    expect(await screen.findByRole("alert")).toHaveTextContent(texts.failed);
    expect(screen.getByLabelText("Message")).toHaveValue(request.message);
    expect(
      screen.getByRole("button", { name: "Send message" }),
    ).toBeEnabled();
  });
});
