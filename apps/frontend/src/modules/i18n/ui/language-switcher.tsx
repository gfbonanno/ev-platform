"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALES, localeSettings, switchLocale, type Locale } from "../domain/locale";

export type LanguageSwitcherProps = {
  current: Locale;
  /** Accessible name of the navigation, in the current language. */
  label: string;
};

/**
 * Links to the same page in each language. It is a Client Component because
 * it reads the current path with usePathname().
 */
export function LanguageSwitcher({ current, label }: LanguageSwitcherProps) {
  const pathname = usePathname();
  return (
    <nav aria-label={label}>
      <ul className="m-0 flex list-none gap-3 p-0 text-caption">
        {LOCALES.map((locale) => (
          <li key={locale}>
            <Link
              href={switchLocale(pathname, locale)}
              hrefLang={locale}
              lang={locale}
              aria-current={locale === current ? "page" : undefined}
              className="text-ink-muted underline-offset-4 hover:underline aria-[current=page]:font-semibold aria-[current=page]:text-ink"
            >
              {localeSettings[locale].name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
