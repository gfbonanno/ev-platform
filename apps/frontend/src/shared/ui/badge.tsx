import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

const tones = {
  default: "bg-brand-200 text-ink",
  gold: "bg-sun-400 text-ink",
  lavender: "bg-surface-200 text-accent-600",
} as const;

export type BadgeTone = keyof typeof tones;

export type BadgeProps = ComponentProps<"span"> & { tone?: BadgeTone };

export function Badge({ tone = "default", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs leading-[18px] font-semibold tracking-[0.04em]",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
