import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

/** Centers the content and limits its width. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto w-full max-w-[1160px] px-6", className)}
      {...props}
    />
  );
}
