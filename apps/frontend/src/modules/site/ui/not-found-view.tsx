import { ButtonLink, Container, Eyebrow } from "@/shared/ui";
import { PageMain } from "./page-main";
import { SiteHeader } from "./site-header";

/** The 404 page, in the site style. */
export function NotFoundView() {
  return (
    <>
      <SiteHeader />
      <PageMain className="flex flex-1 items-center py-24">
        <Container className="flex max-w-2xl flex-col items-center gap-6 text-center">
          <Eyebrow>Error 404</Eyebrow>
          <h1 className="text-display">No encontramos esta página</h1>
          <p className="text-lead">
            Puede que el enlace esté mal escrito o que la página ya no exista.
          </p>
          <ButtonLink href="/">Volver al inicio</ButtonLink>
        </Container>
      </PageMain>
    </>
  );
}
