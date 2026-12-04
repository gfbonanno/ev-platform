import { LanguageSwitcher, type Locale } from "@/modules/i18n";
import { Container } from "@/shared/ui";
import { Logo } from "./logo";

export type SiteFooterProps = {
  locale: Locale;
  homeHref: string;
  /** "Legal notice · Privacy" in the current language. */
  legal: string;
  /** Accessible name of the language switcher. */
  languageLabel: string;
};

export function SiteFooter({
  locale,
  homeHref,
  legal,
  languageLabel,
}: SiteFooterProps) {
  return (
    <footer className="py-8">
      <Container className="flex flex-col items-center justify-between gap-3 md:flex-row">
        <Logo href={homeHref} />
        <LanguageSwitcher current={locale} label={languageLabel} />
        <p className="text-caption">© 2026 Emily-Viktoria · {legal}</p>
      </Container>
    </footer>
  );
}
