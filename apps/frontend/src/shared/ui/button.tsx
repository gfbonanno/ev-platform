import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/cn";

const variants = {
  primary:
    "bg-brand-600 text-on-brand hover:bg-brand-700 hover:shadow-soft hover:-translate-y-px",
  secondary: "bg-surface-000 text-ink border-ink hover:bg-surface-100",
  ghost:
    "bg-transparent text-brand-600 px-0 hover:underline hover:underline-offset-4",
} as const;

const sizes = {
  md: "px-6 py-3.5 text-[15px]",
  lg: "px-8 py-[18px] text-[17px]",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

type ButtonStyleProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  className?: string;
};

/** The button look, shared by Button and ButtonLink. */
export function buttonStyles({
  variant = "primary",
  size = "md",
  block = false,
  className,
}: ButtonStyleProps = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-pill border-[1.5px] border-transparent font-semibold leading-5 no-underline transition cursor-pointer",
    "focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent-600",
    "disabled:cursor-not-allowed disabled:opacity-60",
    sizes[size],
    variants[variant],
    block && "w-full",
    className,
  );
}

export type ButtonProps = ComponentProps<"button"> &
  Omit<ButtonStyleProps, "className">;

export function Button({
  variant,
  size,
  block,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, block, className })}
      {...props}
    />
  );
}

export type ButtonLinkProps = ComponentProps<typeof Link> &
  Omit<ButtonStyleProps, "className">;

/** A link that looks like a button. Use it for navigation and page anchors. */
export function ButtonLink({
  variant,
  size,
  block,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonStyles({ variant, size, block, className })}
      {...props}
    />
  );
}
