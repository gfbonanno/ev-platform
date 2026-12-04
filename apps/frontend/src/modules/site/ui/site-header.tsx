import type { ReactNode } from "react";
import { Container } from "@/shared/ui";
import { Logo } from "./logo";

export type SiteHeaderProps = {
  /** The page call to action, for example a "Comprar curso" link. */
  action?: ReactNode;
};

/**
 * The top bar with the logo. It has no background of its own, so each page
 * renders it inside its hero and passes its own action.
 */
export function SiteHeader({ action }: SiteHeaderProps) {
  return (
    <header>
      <Container className="flex items-center justify-between gap-4 py-4">
        <Logo />
        {action}
      </Container>
    </header>
  );
}
