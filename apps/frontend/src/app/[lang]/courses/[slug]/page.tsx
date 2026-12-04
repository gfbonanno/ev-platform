import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary } from "@/modules/i18n";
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

/** The product for the route, or the 404 page when the slug is unknown. */
async function loadProduct(
  params: CoursePageProps["params"],
): Promise<Product> {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (product === null) {
    notFound();
  }
  return product;
}

export async function generateMetadata({
  params,
}: CoursePageProps): Promise<Metadata> {
  const [locale, product] = await Promise.all([
    localeFromParams(params),
    loadProduct(params),
  ]);
  return buildPageMetadata(loadSiteConfig(), {
    locale,
    title: product.name,
    description: product.lead,
    path: `/courses/${product.slug}`,
  });
}

export default async function CoursePage({ params }: CoursePageProps) {
  const [locale, product] = await Promise.all([
    localeFromParams(params),
    loadProduct(params),
  ]);
  return (
    <ProductLanding
      product={product}
      locale={locale}
      texts={getDictionary(locale).product}
    />
  );
}
