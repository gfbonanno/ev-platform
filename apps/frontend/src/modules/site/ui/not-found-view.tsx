import type { Dictionary, Locale } from "@/modules/i18n";
import { ButtonLink, Container, Eyebrow } from "@/shared/ui";
import { PageMain } from "./page-main";
import { SiteHeader } from "./site-header";

export type NotFoundMessage = {
  locale: Locale;
  texts: Dictionary["notFound"];
  homeHref: string;
};

export type NotFoundViewProps = {
  /**
   * One message per language. A static site has no server to choose the
   * language of an unknown URL, so the page shows them all.
   */
  messages: readonly [NotFoundMessage, ...NotFoundMessage[]];
};

/** The 404 page, in the site style. The first message is the main one. */
export function NotFoundView({ messages }: NotFoundViewProps) {
  const [main, ...others] = messages;
  return (
    <>
      <SiteHeader homeHref={main.homeHref} />
      <PageMain className="flex flex-1 items-center py-24">
        <Container className="flex max-w-2xl flex-col items-center gap-16 text-center">
          <section lang={main.locale} className="flex flex-col items-center gap-6">
            <Eyebrow>{main.texts.status}</Eyebrow>
            <h1 className="text-display">{main.texts.heading}</h1>
            <p className="text-lead">{main.texts.lead}</p>
            <ButtonLink href={main.homeHref}>{main.texts.backHome}</ButtonLink>
          </section>
          {others.map((message) => (
            <section
              key={message.locale}
              lang={message.locale}
              className="flex flex-col items-center gap-4"
            >
              <h2 className="text-h2">{message.texts.heading}</h2>
              <p className="text-body text-ink-muted">{message.texts.lead}</p>
              <ButtonLink href={message.homeHref} variant="secondary">
                {message.texts.backHome}
              </ButtonLink>
            </section>
          ))}
        </Container>
      </PageMain>
    </>
  );
}
