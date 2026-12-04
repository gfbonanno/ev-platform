import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

/** A short uppercase label above a heading. */
export function Eyebrow({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "text-[13px] leading-[18px] font-semibold tracking-[0.14em] uppercase text-accent-600",
        className,
      )}
      {...props}
    />
  );
}
