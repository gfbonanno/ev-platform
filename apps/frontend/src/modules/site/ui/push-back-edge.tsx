import Link from "next/link";
import { PUSH_BACK } from "./page-push";

/** The width of the strip that stays visible on the left of the card. */
export const PUSH_EDGE_WIDTH = 10;

export type PushBackEdgeProps = {
  /** The page under the card, where the strip leads. */
  href: string;
  /** What the strip does, for screen readers and the tooltip. */
  label: string;
};

/**
 * The thin strip on the left of a page that was pushed in as a card. It
 * leaves the page below visible and closes the card when clicked: the card
 * slides back out to the right. The page content must be shifted by
 * PUSH_EDGE_WIDTH so that the strip is not covered.
 */
export function PushBackEdge({ href, label }: PushBackEdgeProps) {
  return (
    <Link
      href={href}
      transitionTypes={[PUSH_BACK]}
      aria-label={label}
      title={label}
      style={{ width: PUSH_EDGE_WIDTH }}
      className="fixed inset-y-0 left-0 z-20 cursor-pointer transition-colors hover:bg-surface-200 focus-visible:bg-surface-200"
    />
  );
}
