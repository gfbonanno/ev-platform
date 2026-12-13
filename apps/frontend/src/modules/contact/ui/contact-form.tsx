"use client";

import { useRef, useState, type FormEvent } from "react";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";
import { InvalidContactRequestError } from "../application/send-contact-request";
import { isEmailAddress, type ContactRequest } from "../domain/contact-request";
import type { Option } from "./contact-options";

export type ContactFormTexts = {
  name: string;
  surname: string;
  email: string;
  /** Shown under the email field when its format is wrong. */
  emailInvalid: string;
  country: string;
  countryPlaceholder: string;
  language: string;
  birthDate: string;
  send: string;
  sending: string;
  sent: string;
  invalid: string;
  failed: string;
};

export type ContactFormProps = {
  texts: ContactFormTexts;
  countries: Option[];
  languages: Option[];
  /** The language that the form selects first: the page language. */
  defaultLanguage: string;
  /** Delivers the request. The form only knows that it can fail. */
  onSend: (request: ContactRequest) => Promise<void>;
};

type Status = "idle" | "sending" | "sent" | "invalid" | "failed";

const labelStyles = "flex flex-col gap-2 font-semibold";
const fieldStyles =
  "w-full rounded-sm border-[1.5px] border-line-strong bg-surface-000 px-4 py-3 text-body font-normal text-ink";

const EMAIL_ERROR_ID = "contact-email-error";

function text(data: FormData, field: keyof ContactRequest): string {
  const value = data.get(field);
  return typeof value === "string" ? value : "";
}

/** The contact form, with its sending, sent and error states. */
export function ContactForm({
  texts,
  countries,
  languages,
  defaultLanguage,
  onSend,
}: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [emailError, setEmailError] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (!isEmailAddress(text(data, "email"))) {
      setEmailError(true);
      emailRef.current?.focus();
      return;
    }
    setStatus("sending");
    try {
      await onSend({
        name: text(data, "name"),
        surname: text(data, "surname"),
        email: text(data, "email"),
        country: text(data, "country"),
        language: text(data, "language"),
        birthDate: text(data, "birthDate"),
      });
      setStatus("sent");
    } catch (error) {
      setStatus(error instanceof InvalidContactRequestError ? "invalid" : "failed");
    }
  }

  if (status === "sent") {
    return (
      <p role="status" className="text-lead text-center text-ink">
        {texts.sent}
      </p>
    );
  }

  const sending = status === "sending";
  const error =
    status === "invalid" ? texts.invalid : status === "failed" ? texts.failed : null;
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
      <div className="grid gap-5 md:grid-cols-2">
        <label className={labelStyles}>
          {texts.name}
          <input
            name="name"
            autoComplete="given-name"
            required
            maxLength={100}
            className={fieldStyles}
          />
        </label>
        <label className={labelStyles}>
          {texts.surname}
          <input
            name="surname"
            autoComplete="family-name"
            required
            maxLength={100}
            className={fieldStyles}
          />
        </label>
      </div>
      <div className="flex flex-col gap-2">
        <label className={labelStyles}>
          {texts.email}
          <input
            ref={emailRef}
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={254}
            aria-invalid={emailError}
            aria-describedby={emailError ? EMAIL_ERROR_ID : undefined}
            // Check when the visitor leaves the field, and again on each
            // change once the error shows, so it goes away when fixed.
            onBlur={(event) => {
              const value = event.currentTarget.value;
              if (value !== "") setEmailError(!isEmailAddress(value));
            }}
            onChange={(event) => {
              if (emailError) {
                setEmailError(!isEmailAddress(event.currentTarget.value));
              }
            }}
            // Show this message instead of the browser bubble, which is in
            // the browser language and not in the page language.
            onInvalid={(event) => {
              event.preventDefault();
              setEmailError(true);
            }}
            className={cn(fieldStyles, "aria-invalid:border-danger")}
          />
        </label>
        {emailError && (
          <p id={EMAIL_ERROR_ID} className="text-[15px] leading-5 text-danger">
            {texts.emailInvalid}
          </p>
        )}
      </div>
      <label className={labelStyles}>
        {texts.country}
        <select
          name="country"
          autoComplete="country"
          required
          defaultValue=""
          className={fieldStyles}
        >
          <option value="" disabled>
            {texts.countryPlaceholder}
          </option>
          {countries.map((country) => (
            <option key={country.value} value={country.value}>
              {country.label}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-5 md:grid-cols-2">
        <label className={labelStyles}>
          {texts.language}
          <select
            name="language"
            required
            defaultValue={defaultLanguage}
            className={fieldStyles}
          >
            {languages.map((language) => (
              <option
                key={language.value}
                value={language.value}
                lang={language.value}
              >
                {language.label}
              </option>
            ))}
          </select>
        </label>
        <label className={labelStyles}>
          {texts.birthDate}
          <input
            name="birthDate"
            type="date"
            autoComplete="bday"
            required
            min="1900-01-01"
            className={fieldStyles}
          />
        </label>
      </div>
      {error !== null && (
        <p role="alert" className="text-body text-danger">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" block disabled={sending}>
        {sending ? texts.sending : texts.send}
      </Button>
    </form>
  );
}
