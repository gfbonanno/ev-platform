import type { Metadata } from "next";
import {
  DEFAULT_LOCALE,
  getDictionary,
  LOCALES,
  localizedPath,
  type Locale,
} from "@/modules/i18n";
import { NotFoundView, type NotFoundMessage } from "@/modules/site";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: getDictionary(DEFAULT_LOCALE).notFound.metaTitle,
};

function messageFor(locale: Locale): NotFoundMessage {
  return {
    locale,
    texts: getDictionary(locale).notFound,
    homeHref: localizedPath(locale, "/"),
  };
}

/** The default language first, then the others. */
const messages: [NotFoundMessage, ...NotFoundMessage[]] = [
  messageFor(DEFAULT_LOCALE),
  ...LOCALES.filter((locale) => locale !== DEFAULT_LOCALE).map(messageFor),
];

/**
 * Shown for any URL that matches no route. It skips the layouts, so it
 * brings its own <html>, fonts and styles.
 */
export default function GlobalNotFound() {
  return (
    <html lang={DEFAULT_LOCALE} className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <NotFoundView messages={messages} />
      </body>
    </html>
  );
}
