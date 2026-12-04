import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/modules/i18n";

/** The locale of the route, or the 404 page for an unsupported one. */
export async function localeFromParams(
  params: Promise<{ lang: string }>,
): Promise<Locale> {
  const { lang } = await params;
  if (!isLocale(lang)) {
    notFound();
  }
  return lang;
}
