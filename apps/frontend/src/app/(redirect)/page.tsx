import Link from "next/link";
import {
  DEFAULT_LOCALE,
  LOCALES,
  localeSettings,
  localizedPath,
} from "@/modules/i18n";

/** The default language home, with the trailing slash of the static export. */
const target = `${localizedPath(DEFAULT_LOCALE, "/")}/`;

/**
 * "/" sends the visitor to the default language. A static export has no
 * server redirect, so the page uses a meta refresh, which works without
 * JavaScript too. The links are the fallback.
 */
export default function RootRedirect() {
  // next/link adds the base path to links, but not to a meta tag.
  const basePath = process.env.BASE_PATH ?? "";
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <meta httpEquiv="refresh" content={`0; url=${basePath}${target}`} />
      <ul className="m-0 flex list-none gap-6 p-0">
        {LOCALES.map((locale) => (
          <li key={locale}>
            <Link
              href={`${localizedPath(locale, "/")}/`}
              hrefLang={locale}
              lang={locale}
            >
              {localeSettings[locale].name}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
