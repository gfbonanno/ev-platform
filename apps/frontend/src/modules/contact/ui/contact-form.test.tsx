import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvalidContactRequestError } from "../application/send-contact-request";
import type { ContactRequest } from "../domain/contact-request";
import { ContactForm, type ContactFormProps } from "./contact-form";

const props: Omit<ContactFormProps, "onSend"> = {
  texts: {
    name: "First name",
    surname: "Surname",
    email: "Email",
    country: "Country",
    countryPlaceholder: "Choose your country",
    language: "Preferred language",
    birthDate: "Date of birth",
    send: "Send",
    sending: "Sending…",
    sent: "Thank you! We will reply soon.",
    invalid: "Please check your details.",
    failed: "We could not send your details.",
  },
  countries: [
    { value: "CZ", label: "Czechia" },
    { value: "ES", label: "Spain" },
  ],
  languages: [
    { value: "en", label: "English" },
    { value: "cs", label: "Čeština" },
  ],
  defaultLanguage: "en",
};

const request: ContactRequest = {
  name: "Ada",
  surname: "Lovelace",
  email: "ada@example.com",
  country: "CZ",
  language: "cs",
  birthDate: "1990-05-31",
};

function fillAndSubmit() {
  const fields: [string, string][] = [
    ["First name", request.name],
    ["Surname", request.surname],
    ["Email", request.email],
    ["Country", request.country],
    ["Preferred language", request.language],
    ["Date of birth", request.birthDate],
  ];
  for (const [label, value] of fields) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
}

describe("ContactForm", () => {
  it("asks for the personal details, all required", () => {
    render(<ContactForm {...props} onSend={vi.fn()} />);

    expect(screen.getByRole("textbox", { name: "First name" })).toBeRequired();
    expect(screen.getByRole("textbox", { name: "Surname" })).toBeRequired();
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
      "type",
      "email",
    );
    expect(screen.getByRole("combobox", { name: "Country" })).toBeRequired();
    expect(screen.getByLabelText("Date of birth")).toHaveAttribute(
      "type",
      "date",
    );
  });

  it("starts with no country and with the page language", () => {
    render(<ContactForm {...props} onSend={vi.fn()} />);

    expect(screen.getByRole("combobox", { name: "Country" })).toHaveValue("");
    expect(
      screen.getByRole("combobox", { name: "Preferred language" }),
    ).toHaveValue("en");
  });

  it("sends what the visitor wrote and then thanks them", async () => {
    const onSend = vi.fn().mockResolvedValue(undefined);
    render(<ContactForm {...props} onSend={onSend} />);

    fillAndSubmit();

    expect(await screen.findByRole("status")).toHaveTextContent(
      props.texts.sent,
    );
    expect(onSend).toHaveBeenCalledWith(request);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("disables the button while the details are on their way", async () => {
    render(
      <ContactForm {...props} onSend={() => new Promise<void>(() => {})} />,
    );

    fillAndSubmit();

    expect(
      await screen.findByRole("button", { name: "Sending…" }),
    ).toBeDisabled();
  });

  it("asks the visitor to check the details that the team rejects", async () => {
    const onSend = vi
      .fn()
      .mockRejectedValue(new InvalidContactRequestError(["birthDate"]));
    render(<ContactForm {...props} onSend={onSend} />);

    fillAndSubmit();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      props.texts.invalid,
    );
  });

  it("shows an error and keeps the form when sending fails", async () => {
    const onSend = vi.fn().mockRejectedValue(new Error("offline"));
    render(<ContactForm {...props} onSend={onSend} />);

    fillAndSubmit();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      props.texts.failed,
    );
    expect(screen.getByLabelText("Surname")).toHaveValue(request.surname);
    expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();
  });
});
