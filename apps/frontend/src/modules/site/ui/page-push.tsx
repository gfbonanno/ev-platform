import { ViewTransition, type ReactNode } from "react";

/**
 * The transition type of a "push" navigation. A link opts in with
 * transitionTypes={[PUSH_FORWARD]}. The CSS in globals.css animates it.
 */
export const PUSH_FORWARD = "push-forward";

/**
 * The page that is covered. When a link with PUSH_FORWARD leaves it, it
 * stays still while the next page slides over it. Any other navigation
 * leaves it without animation.
 */
export function PagePushedOver({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      exit={{ [PUSH_FORWARD]: PUSH_FORWARD, default: "none" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}

/**
 * The page that covers. When it opens through a link with PUSH_FORWARD it
 * slides in from the right, like a card over the previous page. Any other
 * navigation shows it without animation.
 */
export function PagePushedIn({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ [PUSH_FORWARD]: PUSH_FORWARD, default: "none" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
