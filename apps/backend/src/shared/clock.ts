/** Injection token for the Clock port. */
export const CLOCK = Symbol('Clock');

/** Gives the current time. Use cases depend on it so tests can fix the time. */
export interface Clock {
  now(): Date;
}

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
