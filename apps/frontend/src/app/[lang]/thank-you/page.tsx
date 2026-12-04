import type { Metadata } from "next";
import { PaymentSuccess } from "@/modules/checkout";
import { getDictionary, localizedPath } from "@/modules/i18n";
import { localeFromParams } from "../locale-from-params";

type ThankYouPageProps = {
  params: Promise<{ lang: string }>;
};

export async function generateMetadata({
  params,
}: ThankYouPageProps): Promise<Metadata> {
  const locale = await localeFromParams(params);
  return {
    title: getDictionary(locale).thankYou.metaTitle,
    robots: { index: false, follow: false },
  };
}

export default async function ThankYouPage({ params }: ThankYouPageProps) {
  const locale = await localeFromParams(params);
  return (
    <PaymentSuccess
      homeHref={localizedPath(locale, "/")}
      texts={getDictionary(locale).thankYou}
    />
  );
}
