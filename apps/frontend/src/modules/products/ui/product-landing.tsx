import { SiteHeader } from "@/modules/site";
import { ButtonLink, Container } from "@/shared/ui";
import type { Product } from "../domain/product";

export type ProductLandingProps = {
  product: Product;
};

/** The landing page of one product. The next tasks add its sections. */
export function ProductLanding({ product }: ProductLandingProps) {
  return (
    <>
      <SiteHeader
        action={
          <ButtonLink href="#comprar" variant="secondary">
            Comprar curso
          </ButtonLink>
        }
      />
      <main className="flex-1 py-24">
        <Container className="flex flex-col items-center gap-6 text-center">
          <h1 className="text-display max-w-[860px]">{product.name}</h1>
          <p className="text-lead max-w-[640px]">{product.lead}</p>
        </Container>
      </main>
    </>
  );
}
