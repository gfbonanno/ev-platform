import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getDictionary } from "@/modules/i18n";
import { InvalidContactRequestError } from "../application/send-contact-request";
import type { ContactRequest } from "../domain/contact-request";
import { ContactForm } from "./contact-form";

const texts = getDictionary("en").contact;

const request: ContactRequest = {
  name: "Ada",
  surname: "Lovelace",
  email: "ada@example.com",
  birthDate: "1990-05-31",
  instagram: "@ada.lovelace",
};

function fill(values: Partial<ContactRequest> = {}) {
  const filled = { ...request, ...values };
  // The labels of the required fields end with "*", so the text fields are
  // found by their accessible name, which leaves the hidden "*" out.
  const textFields: [string, string][] = [
    [texts.name, filled.name],
    [texts.surname, filled.surname],
    [texts.email, filled.email],
    [texts.instagram, filled.instagram],
  ];
  for (const [name, value] of textFields) {
    fireEvent.change(screen.getByRole("textbox", { name }), {
      target: { value },
    });
  }
  fireEvent.change(screen.getByLabelText(texts.birthDate), {
    target: { value: filled.birthDate },
  });
}

function fillAndSubmit(values: Partial<ContactRequest> = {}) {
  fill(values);
  fireEvent.click(screen.getByRole("button", { name: texts.send }));
}

describe("ContactForm", () => {
  it("requires all fields but the date of birth", () => {
    render(<ContactForm texts={texts} onSend={vi.fn()} />);

    expect(screen.getByRole("textbox", { name: texts.name })).toBeRequired();
    expect(screen.getByRole("textbox", { name: texts.surname })).toBeRequired();
    expect(screen.getByRole("textbox", { name: texts.email })).toBeRequired();
    expect(
      screen.getByRole("textbox", { name: texts.instagram }),
    ).toBeRequired();
    expect(screen.getByLabelText(texts.birthDate)).not.toBeRequired();
    expect(screen.getByLabelText(texts.birthDate)).toHaveAttribute(
      "type",
      "date",
    );
  });

  it("marks the required fields with a * that screen readers skip", () => {
    render(<ContactForm texts={texts} onSend={vi.fn()} />);

    expect(screen.getByText(texts.requiredNote)).toBeInTheDocument();
    const marks = screen.getAllByText("*");
    expect(marks).toHaveLength(4);
    for (const mark of marks) {
      expect(mark).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("explains what to write in the Instagram field", () => {
    render(<ContactForm texts={texts} onSend={vi.fn()} />);

    expect(
      screen.getByRole("textbox", { name: texts.instagram }),
    ).toHaveAccessibleDescription(texts.instagramHint);
  });

  it("sends what the visitor wrote and then thanks them", async () => {
    const onSend = vi.fn().mockResolvedValue(undefined);
    render(<ContactForm texts={texts} onSend={onSend} />);

    fillAndSubmit();

    expect(await screen.findByRole("status")).toHaveTextContent(texts.sent);
    expect(onSend).toHaveBeenCalledWith(request);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("sends the details without a date of birth", async () => {
    const onSend = vi.fn().mockResolvedValue(undefined);
    render(<ContactForm texts={texts} onSend={onSend} />);

    fillAndSubmit({ birthDate: "" });

    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(onSend).toHaveBeenCalledWith({ ...request, birthDate: "" });
  });

  it("disables the button while the details are on their way", async () => {
    render(
      <ContactForm texts={texts} onSend={() => new Promise<void>(() => {})} />,
    );

    fillAndSubmit();

    expect(
      await screen.findByRole("button", { name: texts.sending }),
    ).toBeDisabled();
  });

  it("asks the visitor to check the details that the team rejects", async () => {
    const onSend = vi
      .fn()
      .mockRejectedValue(new InvalidContactRequestError(["birthDate"]));
    render(<ContactForm texts={texts} onSend={onSend} />);

    fillAndSubmit();

    expect(await screen.findByRole("alert")).toHaveTextContent(texts.invalid);
  });

  it("shows an error and keeps the form when sending fails", async () => {
    const onSend = vi.fn().mockRejectedValue(new Error("offline"));
    render(<ContactForm texts={texts} onSend={onSend} />);

    fillAndSubmit();

    expect(await screen.findByRole("alert")).toHaveTextContent(texts.failed);
    expect(
      screen.getByRole("textbox", { name: texts.surname }),
    ).toHaveValue(request.surname);
    expect(screen.getByRole("button", { name: texts.send })).toBeEnabled();
  });

  describe.each([
    { field: "email", label: texts.email, wrong: "ada@example", right: "ada@example.com", message: texts.emailInvalid },
    { field: "instagram", label: texts.instagram, wrong: "ada lovelace", right: "@ada", message: texts.instagramInvalid },
  ] as const)("$field format", ({ field, label, wrong, right, message }) => {
    it("shows the error under the field when the visitor leaves it", () => {
      render(<ContactForm texts={texts} onSend={vi.fn()} />);
      const input = screen.getByRole("textbox", { name: label });

      fireEvent.change(input, { target: { value: wrong } });
      fireEvent.blur(input);

      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByText(message)).toBeInTheDocument();
      expect(input).toHaveAccessibleDescription(
        expect.stringContaining(message),
      );
    });

    it("shows no error for an empty field that the visitor only visits", () => {
      render(<ContactForm texts={texts} onSend={vi.fn()} />);

      fireEvent.blur(screen.getByRole("textbox", { name: label }));

      expect(screen.queryByText(message)).not.toBeInTheDocument();
    });

    it("removes the error as soon as the value is fixed", () => {
      render(<ContactForm texts={texts} onSend={vi.fn()} />);
      const input = screen.getByRole("textbox", { name: label });
      fireEvent.change(input, { target: { value: wrong } });
      fireEvent.blur(input);

      fireEvent.change(input, { target: { value: right } });

      expect(input).toHaveAttribute("aria-invalid", "false");
      expect(screen.queryByText(message)).not.toBeInTheDocument();
    });

    it("sends nothing and focuses the field when the value is wrong", () => {
      const onSend = vi.fn();
      render(<ContactForm texts={texts} onSend={onSend} />);

      fillAndSubmit({ [field]: wrong });

      expect(onSend).not.toHaveBeenCalled();
      expect(screen.getByRole("textbox", { name: label })).toHaveFocus();
      expect(screen.getByText(message)).toBeInTheDocument();
    });
  });
});
