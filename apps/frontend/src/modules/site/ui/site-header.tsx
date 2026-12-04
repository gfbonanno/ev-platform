import type { ReactNode } from "react";
import { Container } from "@/shared/ui";
import { Logo } from "./logo";

export type SiteHeaderProps = {
  /** The home page of the current language, for the logo link. */
  homeHref: string;
  /** The page call to action, for example a "Buy the course" link. */
  action?: ReactNode;
};

/**
 * The top bar with the logo. It has no background of its own, so each page
 * renders it inside its hero and passes its own action.
 */
export function SiteHeader({ homeHref, action }: SiteHeaderProps) {
  return (
    <header>
      <Container className="flex items-center justify-between gap-4 py-4">
        <Logo href={homeHref} />
        {action}
      </Container>
    </header>
  );
}
