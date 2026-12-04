import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

/*
 * Each background starts with the color the previous one ends with, so the
 * page bands blend into each other. Name: <start>-<end> color.
 */
const backgrounds = {
  white: "bg-surface-000",
  "white-cream":
    "bg-surface-000 bg-linear-to-b from-surface-000 from-35% to-surface-100",
  cream: "bg-surface-100",
  "cream-blush": "bg-surface-100 bg-linear-to-b from-surface-100 to-surface-200",
  "blush-white":
    "bg-surface-200 bg-linear-to-b from-surface-200 to-surface-000 to-70%",
} as const;

export type SectionBackground = keyof typeof backgrounds;

export type SectionProps = ComponentProps<"section"> & {
  background?: SectionBackground;
};

/** A vertical band of the page with the design spacing. */
export function Section({
  background = "white",
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn("py-16 md:py-24", backgrounds[background], className)}
      {...props}
    />
  );
}
