import { LOCALES, localeSettings, type Locale } from "@/modules/i18n";
import { COUNTRY_CODES } from "../domain/country";

export type Option = { value: string; label: string };

/**
 * The countries with their names in the page language, in alphabetical
 * order for that language. The server builds them, so the browser gets the
 * same names in the HTML and in the hydrated form.
 */
export function countryOptions(locale: Locale): Option[] {
  const intl = localeSettings[locale].intl;
  const names = new Intl.DisplayNames([intl], { type: "region" });
  return COUNTRY_CODES.map((code) => ({
    value: code,
    label: names.of(code) ?? code,
  })).sort((a, b) => a.label.localeCompare(b.label, intl));
}

/** The languages the team replies in: the languages of the site. */
export function languageOptions(): Option[] {
  return LOCALES.map((locale) => ({
    value: locale,
    label: localeSettings[locale].name,
  }));
}
