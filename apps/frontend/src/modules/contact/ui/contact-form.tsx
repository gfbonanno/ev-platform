"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/shared/ui";
import type { ContactRequest } from "../domain/contact-request";

export type ContactFormTexts = {
  name: string;
  email: string;
  message: string;
  send: string;
  sending: string;
  sent: string;
  failed: string;
};

export type ContactFormProps = {
  texts: ContactFormTexts;
  /** Delivers the request. The form only knows that it can fail. */
  onSend: (request: ContactRequest) => Promise<void>;
};

type Status = "idle" | "sending" | "sent" | "failed";

const fieldStyles =
  "w-full rounded-sm border-[1.5px] border-line-strong bg-surface-000 px-4 py-3 text-body text-ink";

function text(data: FormData, field: keyof ContactRequest): string {
  const value = data.get(field);
  return typeof value === "string" ? value : "";
}

/** The contact form, with its sending, sent and failed states. */
export function ContactForm({ texts, onSend }: ContactFormProps) {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus("sending");
    try {
      await onSend({
        name: text(data, "name"),
        email: text(data, "email"),
        message: text(data, "message"),
      });
      setStatus("sent");
    } catch {
      setStatus("failed");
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
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
      <label className="flex flex-col gap-2 font-semibold">
        {texts.name}
        <input
          name="name"
          autoComplete="name"
          required
          maxLength={100}
          className={fieldStyles}
        />
      </label>
      <label className="flex flex-col gap-2 font-semibold">
        {texts.email}
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          className={fieldStyles}
        />
      </label>
      <label className="flex flex-col gap-2 font-semibold">
        {texts.message}
        <textarea
          name="message"
          required
          rows={5}
          maxLength={2000}
          className={fieldStyles}
        />
      </label>
      {status === "failed" && (
        <p role="alert" className="text-body text-danger">
          {texts.failed}
        </p>
      )}
      <Button type="submit" size="lg" block disabled={sending}>
        {sending ? texts.sending : texts.send}
      </Button>
    </form>
  );
}
