import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CONTACT_ANCHOR, ContactSection } from "@/modules/contact";
import { getDictionary, type Locale } from "@/modules/i18n";
import {
  findProduct,
  findProductSlugs,
  ProductLanding,
  type Product,
} from "@/modules/products";
import { buildPageMetadata, loadSiteConfig } from "@/modules/site";
import { localeFromParams } from "../../locale-from-params";

type CoursePageProps = {
  params: Promise<{ lang: string; slug: string }>;
};

/**
 * Only the slugs from generateStaticParams exist. The static export has no
 * server to render other slugs, so they get the 404 page.
 */
export const dynamicParams = false;

/**
 * Next.js builds one static page per slug, for each language from the
 * parent layout: /en/courses/a and /cs/courses/a.
 */
export async function generateStaticParams() {
  const slugs = await findProductSlugs();
  return slugs.map((slug) => ({ slug }));
}

/**
 * The locale and the product of the route, in that language, or the 404
 * page when the language or the slug is unknown.
 */
async function loadRoute(
  params: CoursePageProps["params"],
): Promise<{ locale: Locale; product: Product }> {
  const locale = await localeFromParams(params);
  const { slug } = await params;
  const product = await findProduct(slug, locale);
  if (product === null) {
    notFound();
  }
  return { locale, product };
}

export async function generateMetadata({
  params,
}: CoursePageProps): Promise<Metadata> {
  const { locale, product } = await loadRoute(params);
  return buildPageMetadata(loadSiteConfig(), {
    locale,
    title: product.name,
    description: product.lead,
    path: `/courses/${product.slug}`,
  });
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { locale, product } = await loadRoute(params);
  const dictionary = getDictionary(locale);
  return (
    <ProductLanding
      product={product}
      locale={locale}
      texts={dictionary.product}
      actionHref={`#${CONTACT_ANCHOR}`}
    >
      <ContactSection locale={locale} texts={dictionary.contact} />
    </ProductLanding>
  );
}
