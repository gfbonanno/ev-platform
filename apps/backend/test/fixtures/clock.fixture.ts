import { Clock } from '../../src/shared/clock.js';
import { FIXED_NOW } from './contact-request.fixture.js';

/** A clock that always returns the same instant. */
export function aFixedClock(now: Date = FIXED_NOW): Clock {
  return { now: () => new Date(now) };
}
