import type { Locale } from "@/modules/i18n";
import { Container, Section } from "@/shared/ui";
import { ConnectedContactForm } from "./connected-contact-form";
import { CONTACT_ANCHOR } from "./contact-anchor";
import type { ContactFormTexts } from "./contact-form";
import { countryOptions, languageOptions } from "./contact-options";

export type ContactSectionProps = {
  locale: Locale;
  texts: ContactFormTexts & { title: string; lead: string };
};

const HEADING_ID = "contact-title";

/** The contact card where visitors leave their details for the team. */
export function ContactSection({ locale, texts }: ContactSectionProps) {
  return (
    <Section
      id={CONTACT_ANCHOR}
      background="blush-white"
      aria-labelledby={HEADING_ID}
    >
      <Container className="max-w-[640px]">
        <div className="flex flex-col gap-5 rounded-lg bg-surface-000 p-6 shadow-lift md:p-10">
          <div className="flex flex-col gap-3 text-center">
            <h2 id={HEADING_ID} className="text-h2">
              {texts.title}
            </h2>
            <p className="text-body text-ink-muted">{texts.lead}</p>
          </div>
          <ConnectedContactForm
            texts={texts}
            countries={countryOptions(locale)}
            languages={languageOptions()}
            defaultLanguage={locale}
          />
        </div>
      </Container>
    </Section>
  );
}
