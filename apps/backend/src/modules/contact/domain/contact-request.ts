import { ContactConsentRequiredError } from './contact-request.errors.js';

/**
 * `pending` means we stored the request and did not send the email yet.
 * Step 2 (the email) adds the states that follow it.
 */
export type ContactRequestStatus = 'pending';

/** The data a visitor sends through the contact form. */
export interface NewContactRequest {
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  consent: boolean;
}

export interface ContactRequestProps {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  consentAt: Date;
  status: ContactRequestStatus;
  createdAt: Date;
}

export class ContactRequest {
  private constructor(private readonly props: ContactRequestProps) {}

  /** Creates a new request from the form. Consent is required. */
  static create(
    input: NewContactRequest,
    context: { id: string; now: Date },
  ): ContactRequest {
    if (input.consent !== true) {
      throw new ContactConsentRequiredError();
    }

    const phone = input.phone?.trim();

    return new ContactRequest({
      id: context.id,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: phone ? phone : null,
      message: input.message.trim(),
      consentAt: context.now,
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

  get email(): string {
    return this.props.email;
  }

  get phone(): string | null {
    return this.props.phone;
  }

  get message(): string {
    return this.props.message;
  }

  get consentAt(): Date {
    return this.props.consentAt;
  }

  get status(): ContactRequestStatus {
    return this.props.status;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  toProps(): ContactRequestProps {
    return { ...this.props };
  }
}
