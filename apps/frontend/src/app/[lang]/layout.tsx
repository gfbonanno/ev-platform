import type { Metadata } from "next";
import { getDictionary, LOCALES, localizedPath } from "@/modules/i18n";
import {
  buildRootMetadata,
  loadSiteConfig,
  SiteFooter,
  SkipLink,
} from "@/modules/site";
import { fontVariables } from "../fonts";
import "../globals.css";
import { localeFromParams } from "./locale-from-params";

type LangLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
};

/** Only the supported languages exist: /en and /cs. */
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: Pick<LangLayoutProps, "params">): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return buildRootMetadata(loadSiteConfig(), {
    locale,
    description: getDictionary(locale).meta.siteDescription,
  });
}

/** The root layout of every page: the language comes from the URL. */
export default async function LangLayout({ children, params }: LangLayoutProps) {
  const locale = await localeFromParams(params);
  const dictionary = getDictionary(locale);
  return (
    <html lang={locale} className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SkipLink label={dictionary.skipLink} />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter
          locale={locale}
          homeHref={localizedPath(locale, "/")}
          legal={dictionary.footer.legal}
          languageLabel={dictionary.footer.language}
        />
      </body>
    </html>
  );
}
