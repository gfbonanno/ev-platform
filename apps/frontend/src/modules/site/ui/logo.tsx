import Link from "next/link";

export type LogoProps = {
  /** The home page of the current language, for example "/en". */
  href: string;
};

/** The brand logo: a rising sun mark and the name. Links to the home page. */
export function Logo({ href }: LogoProps) {
  return (
    <Link
      href={href}
      className="flex shrink-0 items-center gap-2.5 font-display text-[22px] whitespace-nowrap text-ink no-underline md:text-[26px]"
    >
      <span
        aria-hidden="true"
        className="inline-block h-[11px] w-[22px] rounded-t-full bg-brand-500 shadow-[0_4px_0_-1px_var(--color-accent-500)]"
      />
      Emily-Viktoria
    </Link>
  );
}
