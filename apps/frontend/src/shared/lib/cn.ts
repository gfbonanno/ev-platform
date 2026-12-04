import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Joins class names and resolves Tailwind conflicts: the last class wins.
 * cn("bg-brand-600", "bg-ink") returns "bg-ink".
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
