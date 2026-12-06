import { getDictionary, localizedPath } from "@/modules/i18n";
import { findProduct, findProductSlugs } from "@/modules/products";
import {
  PageMain,
  PagePushedOver,
  PUSH_FORWARD,
  SiteHeader,
} from "@/modules/site";
import { ButtonLink, Container, Eyebrow } from "@/shared/ui";
import { localeFromParams } from "./locale-from-params";

type HomeProps = {
  params: Promise<{ lang: string }>;
};

export default async function Home({ params }: HomeProps) {
  const locale = await localeFromParams(params);
  const texts = getDictionary(locale).home;
  const products = await Promise.all(
    (await findProductSlugs()).map((slug) => findProduct(slug, locale)),
  );
  return (
    <PagePushedOver>
      <div className="flex flex-1 flex-col">
        <SiteHeader homeHref={localizedPath(locale, "/")} />
        <PageMain className="flex flex-1 flex-col justify-center py-24">
          <Container className="flex max-w-3xl flex-col gap-6">
            <Eyebrow>{texts.eyebrow}</Eyebrow>
            <h1 className="text-display">Emily-Viktoria</h1>
            <p className="text-lead">{texts.lead}</p>
            <ul className="m-0 flex list-none flex-wrap gap-4 p-0">
              {products.map(
                (product) =>
                  product && (
                    <li key={product.slug}>
                      <ButtonLink
                        href={localizedPath(locale, `/courses/${product.slug}`)}
                        transitionTypes={[PUSH_FORWARD]}
                      >
                        {texts.courseLink}: {product.name}
                      </ButtonLink>
                    </li>
                  ),
              )}
            </ul>
          </Container>
        </PageMain>
      </div>
    </PagePushedOver>
  );
}
