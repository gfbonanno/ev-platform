import type { Dictionary } from "@/modules/i18n";
import { PageMain, SiteHeader } from "@/modules/site";
import { ButtonLink, Eyebrow } from "@/shared/ui";

export type PaymentSuccessProps = {
  /** The home page of the current language. */
  homeHref: string;
  texts: Dictionary["thankYou"];
};

/**
 * The page after a payment. No page links here while the landing collects
 * contact requests instead of payments. Stripe will redirect here.
 */
export function PaymentSuccess({ homeHref, texts }: PaymentSuccessProps) {
  return (
    <div className="bg-dawn flex flex-1 flex-col">
      <SiteHeader homeHref={homeHref} />
      <PageMain className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="flex max-w-[560px] flex-col items-center gap-5 rounded-lg bg-surface-000 p-12 text-center shadow-lift">
          <span
            aria-hidden="true"
            className="h-12 w-24 rounded-t-full bg-sun-400"
          />
          <Eyebrow className="text-success">{texts.status}</Eyebrow>
          <h1 className="text-h1">
            {texts.heading}{" "}
            <em className="text-brand-600">{texts.headingEmphasis}</em>
          </h1>
          <p className="text-lead">{texts.lead}</p>
          <ButtonLink href={homeHref}>{texts.backHome}</ButtonLink>
        </div>
      </PageMain>
    </div>
  );
}
