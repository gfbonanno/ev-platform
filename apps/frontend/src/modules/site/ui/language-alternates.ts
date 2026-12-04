import { LOCALES, localizedPath, type Locale } from "@/modules/i18n";

/**
 * The canonical URL and the hreflang links of a page, so search engines know
 * each language version. The path has no locale: "/courses/a".
 */
export function languageAlternates(locale: Locale, path: string) {
  return {
    canonical: localizedPath(locale, path),
    languages: Object.fromEntries(
      LOCALES.map((other) => [other, localizedPath(other, path)]),
    ),
  };
}
