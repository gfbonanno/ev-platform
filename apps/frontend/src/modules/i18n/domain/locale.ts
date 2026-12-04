/** The languages of the site. The first one is the default. */
export const LOCALES = ["en", "cs"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export type LocaleSettings = {
  /** For Intl number and date formats, for example "cs-CZ". */
  intl: string;
  /** For the og:locale meta tag, for example "cs_CZ". */
  openGraph: string;
  /** The language name in that language, for the switcher. */
  name: string;
};

export const localeSettings: Record<Locale, LocaleSettings> = {
  en: { intl: "en-IE", openGraph: "en_US", name: "English" },
  cs: { intl: "cs-CZ", openGraph: "cs_CZ", name: "Čeština" },
};

export function isLocale(value: string): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/** "/courses/a" in Czech → "/cs/courses/a". The root path gives "/cs". */
export function localizedPath(locale: Locale, path: string): string {
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** The same path in another locale: "/en/courses/a/" → "/cs/courses/a/". */
export function switchLocale(pathname: string, locale: Locale): string {
  const [, first = "", ...rest] = pathname.split("/");
  if (isLocale(first)) {
    return ["", locale, ...rest].join("/");
  }
  return `/${locale}${pathname}`;
}
