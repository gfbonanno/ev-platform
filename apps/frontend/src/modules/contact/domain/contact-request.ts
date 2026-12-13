/** What a visitor sends to the team from the contact form. */
export type ContactRequest = {
  name: string;
  email: string;
  message: string;
};

export type ContactField = keyof ContactRequest;

const FIELDS: readonly ContactField[] = ["name", "email", "message"];

/** Something, an "@", something, a dot, something. The team checks the rest. */
const EMAIL_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValid(field: ContactField, value: string): boolean {
  const text = value.trim();
  if (field === "email") return EMAIL_ADDRESS.test(text);
  return text.length > 0;
}

/** The fields that are blank or not valid, in form order. */
export function invalidContactFields(request: ContactRequest): ContactField[] {
  return FIELDS.filter((field) => !isValid(field, request[field]));
}
