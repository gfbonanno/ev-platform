import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  findProduct,
  findProductSlugs,
  ProductLanding,
  type Product,
} from "@/modules/products";
import { buildPageMetadata, loadSiteConfig } from "@/modules/site";

type CoursePageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Only the slugs from generateStaticParams exist. The static export has no
 * server to render other slugs, so they get the 404 page.
 */
export const dynamicParams = false;

/** Next.js builds one static page per slug returned here. */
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
  const product = await loadProduct(params);
  return buildPageMetadata(loadSiteConfig(), {
    title: product.name,
    description: product.lead,
    path: `/cursos/${product.slug}`,
  });
}

export default async function CoursePage({ params }: CoursePageProps) {
  const product = await loadProduct(params);
  return <ProductLanding product={product} />;
}
