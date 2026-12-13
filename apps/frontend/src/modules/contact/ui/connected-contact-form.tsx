"use client";

import { sendContact } from "../send-contact";
import { ContactForm, type ContactFormProps } from "./contact-form";

/**
 * The form bound to the module's gateway. It is a client component because
 * it gives the form a function, and a server component can pass only data
 * to a client component.
 */
export function ConnectedContactForm(props: Omit<ContactFormProps, "onSend">) {
  return <ContactForm {...props} onSend={sendContact} />;
}
