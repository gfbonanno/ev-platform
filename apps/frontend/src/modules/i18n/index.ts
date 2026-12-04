export { formatMessage } from "./domain/format-message";
export {
  DEFAULT_LOCALE,
  isLocale,
  LOCALES,
  localeSettings,
  localizedPath,
  switchLocale,
  type Locale,
  type LocaleSettings,
} from "./domain/locale";
export {
  getDictionary,
  type Dictionary,
} from "./infrastructure/get-dictionary";
export {
  LanguageSwitcher,
  type LanguageSwitcherProps,
} from "./ui/language-switcher";
