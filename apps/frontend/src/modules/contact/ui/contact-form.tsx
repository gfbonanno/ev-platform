"use client";

import {
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "@/shared/lib/cn";
import { Button } from "@/shared/ui";
import { InvalidContactRequestError } from "../application/send-contact-request";
import { isEmailAddress, type ContactRequest } from "../domain/contact-request";
import { isInstagramProfile } from "../domain/instagram";

export type ContactFormTexts = {
  /** Explains the "*" next to the required fields. */
  requiredNote: string;
  name: string;
  surname: string;
  email: string;
  /** Shown under the email field when its format is wrong. */
  emailInvalid: string;
  birthDate: string;
  instagram: string;
  /** Shown under the Instagram field: what the visitor can write. */
  instagramHint: string;
  /** Shown under the Instagram field when it is not a username or a link. */
  instagramInvalid: string;
  send: string;
  sending: string;
  sent: string;
  invalid: string;
  failed: string;
};

export type ContactFormProps = {
  texts: ContactFormTexts;
  /** Delivers the request. The form only knows that it can fail. */
  onSend: (request: ContactRequest) => Promise<void>;
};

type Status = "idle" | "sending" | "sent" | "invalid" | "failed";

/** The fields that the form checks in the browser, with their rule. */
const CHECKS = {
  email: isEmailAddress,
  instagram: isInstagramProfile,
} satisfies Partial<Record<keyof ContactRequest, (value: string) => boolean>>;

type CheckedField = keyof typeof CHECKS;

const CHECKED_FIELDS: readonly CheckedField[] = ["email", "instagram"];

const NO_ERRORS: Record<CheckedField, boolean> = {
  email: false,
  instagram: false,
};

const labelStyles = "flex flex-col gap-2 font-semibold";
const fieldStyles =
  "w-full rounded-sm border-[1.5px] border-line-strong bg-surface-000 px-4 py-3 text-body font-normal text-ink aria-invalid:border-danger";
const helpStyles = "text-[15px] leading-5";

const errorId = (field: CheckedField) => `contact-${field}-error`;
const INSTAGRAM_HINT_ID = "contact-instagram-hint";

function text(data: FormData, field: keyof ContactRequest): string {
  const value = data.get(field);
  return typeof value === "string" ? value : "";
}

/**
 * The label text, with a "*" for the required fields. Screen readers skip
 * the "*" and announce "required" from the field instead.
 */
function LabelText({
  children,
  required = false,
}: {
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <span>
      {children}
      {required && (
        <span aria-hidden="true" className="text-danger">
          {" *"}
        </span>
      )}
    </span>
  );
}

/** The contact form, with its sending, sent and error states. */
export function ContactForm({ texts, onSend }: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState(NO_ERRORS);

  function showError(field: CheckedField, invalid: boolean) {
    setErrors((current) => ({ ...current, [field]: invalid }));
  }

  /**
   * The props that check a field: when the visitor leaves it, again on each
   * change once the error shows, and instead of the browser bubble, which is
   * in the browser language and not in the page language.
   */
  function checkedField(
    field: CheckedField,
    describedBy: string[] = [],
  ): InputHTMLAttributes<HTMLInputElement> {
    const ids = errors[field] ? [...describedBy, errorId(field)] : describedBy;
    return {
      name: field,
      required: true,
      "aria-invalid": errors[field],
      "aria-describedby": ids.length > 0 ? ids.join(" ") : undefined,
      onBlur: (event) => {
        const value = event.currentTarget.value;
        if (value !== "") showError(field, !CHECKS[field](value));
      },
      onChange: (event) => {
        if (errors[field]) {
          showError(field, !CHECKS[field](event.currentTarget.value));
        }
      },
      onInvalid: (event) => {
        event.preventDefault();
        showError(field, true);
      },
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const wrong = CHECKED_FIELDS.filter(
      (field) => !CHECKS[field](text(data, field)),
    );
    if (wrong.length > 0) {
      setErrors({
        email: wrong.includes("email"),
        instagram: wrong.includes("instagram"),
      });
      const first = form.elements.namedItem(wrong[0]);
      if (first instanceof HTMLElement) first.focus();
      return;
    }
    setStatus("sending");
    try {
      await onSend({
        name: text(data, "name"),
        surname: text(data, "surname"),
        email: text(data, "email"),
        birthDate: text(data, "birthDate"),
        instagram: text(data, "instagram"),
      });
      setStatus("sent");
    } catch (error) {
      setStatus(
        error instanceof InvalidContactRequestError ? "invalid" : "failed",
      );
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
    status === "invalid"
      ? texts.invalid
      : status === "failed"
        ? texts.failed
        : null;
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
      <p className={cn(helpStyles, "text-ink-muted")}>{texts.requiredNote}</p>
      <div className="grid grid-cols-2 gap-4">
        <label className={labelStyles}>
          <LabelText required>{texts.name}</LabelText>
          <input
            name="name"
            autoComplete="given-name"
            required
            maxLength={100}
            className={fieldStyles}
          />
        </label>
        <label className={labelStyles}>
          <LabelText required>{texts.surname}</LabelText>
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
          <LabelText required>{texts.email}</LabelText>
          <input
            {...checkedField("email")}
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            className={fieldStyles}
          />
        </label>
        {errors.email && (
          <p id={errorId("email")} className={cn(helpStyles, "text-danger")}>
            {texts.emailInvalid}
          </p>
        )}
      </div>
      <label className={labelStyles}>
        <LabelText>{texts.birthDate}</LabelText>
        <input
          name="birthDate"
          type="date"
          autoComplete="bday"
          min="1900-01-01"
          className={fieldStyles}
        />
      </label>
      <div className="flex flex-col gap-2">
        <label className={labelStyles}>
          <LabelText required>{texts.instagram}</LabelText>
          <input
            {...checkedField("instagram", [INSTAGRAM_HINT_ID])}
            autoCapitalize="none"
            spellCheck={false}
            maxLength={200}
            placeholder="@"
            className={fieldStyles}
          />
        </label>
        <p id={INSTAGRAM_HINT_ID} className={cn(helpStyles, "text-ink-muted")}>
          {texts.instagramHint}
        </p>
        {errors.instagram && (
          <p
            id={errorId("instagram")}
            className={cn(helpStyles, "text-danger")}
          >
            {texts.instagramInvalid}
          </p>
        )}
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
