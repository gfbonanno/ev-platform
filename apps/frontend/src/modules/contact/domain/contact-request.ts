import { isCountryCode } from "./country";

/** The details a visitor leaves so the team can send the instructions. */
export type ContactRequest = {
  name: string;
  surname: string;
  email: string;
  /** ISO 3166-1 alpha-2 code, for example "CZ". */
  country: string;
  /** ISO 639-1 code of the language for the reply, for example "cs". */
  language: string;
  /** ISO date, for example "1990-05-31". */
  birthDate: string;
};

export type ContactField = keyof ContactRequest;

const FIELDS: readonly ContactField[] = [
  "name",
  "surname",
  "email",
  "country",
  "language",
  "birthDate",
];

/** Something, an "@", something, a dot, something. The team checks the rest. */
const EMAIL_ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LANGUAGE_CODE = /^[a-z]{2}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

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
      return EMAIL_ADDRESS.test(text);
    case "country":
      return isCountryCode(text);
    case "language":
      return LANGUAGE_CODE.test(text);
    case "birthDate":
      return isPastDate(text, today);
    default:
      return text.length > 0;
  }
}

/** The fields that are blank or not valid, in form order. */
export function invalidContactFields(
  request: ContactRequest,
  today: Date,
): ContactField[] {
  return FIELDS.filter((field) => !isValid(field, request[field], today));
}
