import type { Locale } from "../domain/locale";
import cs from "./dictionaries/cs.json";
import en from "./dictionaries/en.json";

/** The interface texts. English is the reference: every language has its keys. */
export type Dictionary = typeof en;

/*
 * Static JSON files for now. A translation service can replace them later
 * behind this same function.
 */
const dictionaries: Record<Locale, Dictionary> = { en, cs };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
