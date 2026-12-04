import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

export type BulletListProps = Omit<ComponentProps<"ul">, "children"> & {
  items: readonly string[];
};

/** A list with round granada bullets. */
export function BulletList({ items, className, ...props }: BulletListProps) {
  return (
    <ul
      className={cn(
        "m-0 grid list-none gap-2 p-0 text-[15px] leading-[22px]",
        className,
      )}
      {...props}
    >
      {items.map((item, index) => (
        <li
          key={`${index}-${item}`}
          className="relative pl-[22px] before:absolute before:top-[7px] before:left-0 before:size-[9px] before:rounded-full before:bg-brand-500"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}
