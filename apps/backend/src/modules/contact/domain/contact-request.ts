import {
  ContactRequestEmailAlreadySentError,
  InvalidContactRequestError,
} from './contact-request.errors.js';
import { isInstagramProfile } from './instagram.js';

/**
 * - `pending`: stored, and the team email is not sent yet.
 * - `sent`: the team email is sent. This state is final.
 * - `failed`: the last attempt to send the team email failed.
 */
export type ContactRequestStatus = 'pending' | 'sent' | 'failed';

/**
 * The data a visitor sends through the contact form. It has the same shape
 * as `ContactRequest` in apps/frontend/src/modules/contact/domain.
 */
export interface NewContactRequest {
  name: string;
  surname: string;
  email: string;
  /** ISO date, for example "1990-05-31", or "" when the visitor leaves it out. */
  birthDate: string;
  /** An @username or a link to the profile. */
  instagram: string;
}

export type ContactField = keyof NewContactRequest;

const FIELDS: readonly ContactField[] = [
  'name',
  'surname',
  'email',
  'birthDate',
  'instagram',
];

/**
 * A local part, an "@", one or more domain labels separated by single dots,
 * and a top-level domain of at least two letters: "ada@mail.example.cz".
 * Same rule as the frontend.
 */
const EMAIL_ADDRESS = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[A-Za-z]{2,}$/;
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

function isValid(field: ContactField, text: string, today: Date): boolean {
  switch (field) {
    case 'email':
      return EMAIL_ADDRESS.test(text);
    case 'birthDate':
      // Optional: empty, or a real day in the past.
      return text === '' || isPastDate(text, today);
    case 'instagram':
      return isInstagramProfile(text);
    default:
      return text.length > 0;
  }
}

export interface ContactRequestProps {
  id: string;
  name: string;
  surname: string;
  email: string;
  /** ISO date "YYYY-MM-DD", or null when the visitor left it out. */
  birthDate: string | null;
  instagram: string;
  status: ContactRequestStatus;
  createdAt: Date;
}

export class ContactRequest {
  private constructor(private readonly props: ContactRequestProps) {}

  /**
   * Creates a new request from the form. Trims every field, lowercases the
   * email and throws InvalidContactRequestError with every invalid field.
   */
  static create(
    input: NewContactRequest,
    context: { id: string; now: Date },
  ): ContactRequest {
    const clean: NewContactRequest = {
      name: input.name.trim(),
      surname: input.surname.trim(),
      email: input.email.trim().toLowerCase(),
      birthDate: input.birthDate.trim(),
      instagram: input.instagram.trim(),
    };

    const invalid = FIELDS.filter(
      (field) => !isValid(field, clean[field], context.now),
    );
    if (invalid.length > 0) {
      throw new InvalidContactRequestError(invalid);
    }

    return new ContactRequest({
      id: context.id,
      ...clean,
      birthDate: clean.birthDate === '' ? null : clean.birthDate,
      status: 'pending',
      createdAt: context.now,
    });
  }

  /** Rebuilds a stored request. It does not run the creation rules again. */
  static restore(props: ContactRequestProps): ContactRequest {
    return new ContactRequest({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get surname(): string {
    return this.props.surname;
  }

  get email(): string {
    return this.props.email;
  }

  get birthDate(): string | null {
    return this.props.birthDate;
  }

  get instagram(): string {
    return this.props.instagram;
  }

  get status(): ContactRequestStatus {
    return this.props.status;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  /** Records that the team email was sent. */
  markEmailSent(): void {
    this.assertEmailNotSent();
    this.props.status = 'sent';
  }

  /**
   * Records that the team email failed. The request can be sent again
   * later. The error itself goes to the logs, not to the request.
   */
  markEmailFailed(): void {
    this.assertEmailNotSent();
    this.props.status = 'failed';
  }

  private assertEmailNotSent(): void {
    if (this.props.status === 'sent') {
      throw new ContactRequestEmailAlreadySentError(this.props.id);
    }
  }

  toProps(): ContactRequestProps {
    return { ...this.props };
  }
}
