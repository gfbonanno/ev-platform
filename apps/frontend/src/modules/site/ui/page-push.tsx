import { ViewTransition, type ReactNode } from "react";

/**
 * The transition type of a "push" navigation. A link opts in with
 * transitionTypes={[PUSH_FORWARD]}. The CSS in globals.css animates it.
 */
export const PUSH_FORWARD = "push-forward";

/**
 * The transition type of the way back: the card that was pushed in slides
 * out to the right and shows the page under it again.
 */
export const PUSH_BACK = "push-back";

/**
 * The page that is covered. When a link with PUSH_FORWARD leaves it, it
 * stays still while the next page slides over it. When the card slides away
 * again (PUSH_BACK), it comes back from the left. Any other navigation
 * shows and hides it without animation.
 */
export function PagePushedOver({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      exit={{ [PUSH_FORWARD]: "push-forward", default: "none" }}
      enter={{ [PUSH_BACK]: "push-back-reveal", default: "none" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}

/**
 * The page that covers. When it opens through a link with PUSH_FORWARD it
 * slides in from the right, like a card over the previous page. When it
 * closes through a link with PUSH_BACK it slides out to the right. Any other
 * navigation shows and hides it without animation.
 */
export function PagePushedIn({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ [PUSH_FORWARD]: "push-forward", default: "none" }}
      exit={{ [PUSH_BACK]: "push-back-leave", default: "none" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
