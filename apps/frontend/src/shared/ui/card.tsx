import type { ElementType, HTMLAttributes } from "react";
import { cn } from "@/shared/lib/cn";

type CardElement = "div" | "li" | "article" | "figure";

export type CardProps = HTMLAttributes<HTMLElement> & {
  /** The HTML element to render, so the card keeps the right semantics. */
  as?: CardElement;
};

/** A white box with a soft border, for modules, testimonials and similar. */
export function Card({ as = "div", className, ...props }: CardProps) {
  const Component: ElementType = as;
  return (
    <Component
      className={cn(
        "flex flex-col gap-4 rounded-md border border-line bg-surface-000 p-8",
        className,
      )}
      {...props}
    />
  );
}
