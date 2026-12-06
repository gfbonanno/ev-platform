import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, localizedPath, type Locale } from "@/modules/i18n";
import {
  findProduct,
  findProductSlugs,
  ProductLanding,
  type Product,
} from "@/modules/products";
import {
  buildPageMetadata,
  loadSiteConfig,
  PagePushedIn,
  PUSH_EDGE_WIDTH,
  PushBackEdge,
} from "@/modules/site";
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
  const texts = getDictionary(locale).product;
  return (
    <>
      {/* Outside the card, so it stays put while the card slides. */}
      <PushBackEdge
        href={localizedPath(locale, "/")}
        label={texts.backToHome}
      />
      <PagePushedIn>
        {/* The card: it leaves a strip on the left for PushBackEdge. */}
        <div
          className="flex flex-1 flex-col shadow-[-8px_0_24px_rgb(30_36_66/0.16)]"
          style={{ marginLeft: PUSH_EDGE_WIDTH }}
        >
          <ProductLanding product={product} locale={locale} texts={texts} />
        </div>
      </PagePushedIn>
    </>
  );
}
