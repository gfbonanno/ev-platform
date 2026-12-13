"use client";

import { Container, Eyebrow, Section } from "@/shared/ui";
import { sendContact } from "../send-contact";
import { CONTACT_ANCHOR } from "./contact-anchor";
import { ContactForm, type ContactFormTexts } from "./contact-form";

export type ContactSectionProps = {
  texts: ContactFormTexts & { eyebrow: string; title: string; lead: string };
};

const HEADING_ID = "contact-title";

/**
 * The contact card where visitors ask the team for the instructions.
 * It is a client component because it gives the form a function, and a
 * server component can pass only data to a client component.
 */
export function ContactSection({ texts }: ContactSectionProps) {
  return (
    <Section
      id={CONTACT_ANCHOR}
      background="blush-white"
      aria-labelledby={HEADING_ID}
    >
      <Container className="max-w-[560px]">
        <div className="flex flex-col gap-5 rounded-lg bg-surface-000 p-6 shadow-lift md:p-10">
          <div className="flex flex-col gap-3 text-center">
            <Eyebrow>{texts.eyebrow}</Eyebrow>
            <h2 id={HEADING_ID} className="text-h2">
              {texts.title}
            </h2>
            <p className="text-body text-ink-muted">{texts.lead}</p>
          </div>
          <ContactForm texts={texts} onSend={sendContact} />
        </div>
      </Container>
    </Section>
  );
}
