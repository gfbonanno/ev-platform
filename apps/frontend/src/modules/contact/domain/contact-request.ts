import { isInstagramProfile } from "./instagram";

/** The details a visitor leaves so the team can send more information. */
export type ContactRequest = {
  name: string;
  surname: string;
  email: string;
  /** ISO date, for example "1990-05-31", or "" when the visitor leaves it out. */
  birthDate: string;
  /** An @username or a link to the profile. */
  instagram: string;
};

export type ContactField = keyof ContactRequest;

const FIELDS: readonly ContactField[] = [
  "name",
  "surname",
  "email",
  "birthDate",
  "instagram",
];

/**
 * A local part, an "@", one or more domain labels separated by single dots,
 * and a top-level domain of at least two letters: "ada@mail.example.cz".
 * Only the email that the team sends proves that the address exists.
 */
const EMAIL_ADDRESS = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[A-Za-z]{2,}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Whether the text, without the spaces around it, looks like an address. */
export function isEmailAddress(value: string): boolean {
  return EMAIL_ADDRESS.test(value.trim());
}

/** A real calendar day before today. ISO dates compare as plain text. */
function isPastDate(value: string, today: Date): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return false;
  // "2001-02-30" parses as 2 March, so the day must survive the round trip.
  if (date.toISOString().slice(0, 10) !== value) return false;
  return value < today.toISOString().slice(0, 10);
}

function isValid(field: ContactField, value: string, today: Date): boolean {
  const text = value.trim();
  switch (field) {
    case "email":
      return isEmailAddress(text);
    case "birthDate":
      // Optional: empty, or a real day in the past.
      return text === "" || isPastDate(text, today);
    case "instagram":
      return isInstagramProfile(text);
    default:
      return text.length > 0;
  }
}

/** The fields that are missing or not valid, in form order. */
export function invalidContactFields(
  request: ContactRequest,
  today: Date,
): ContactField[] {
  return FIELDS.filter((field) => !isValid(field, request[field], today));
}
