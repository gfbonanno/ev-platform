import { PageMain, SiteHeader } from "@/modules/site";
import { Container, Eyebrow } from "@/shared/ui";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <PageMain className="flex flex-1 flex-col justify-center py-24">
        <Container className="flex max-w-3xl flex-col gap-6">
          <Eyebrow>Marketing × Astrología</Eyebrow>
          <h1 className="text-display">Emily-Viktoria</h1>
          <p className="text-lead">
            Las landings de los cursos llegan en los próximos milestones.
          </p>
        </Container>
      </PageMain>
    </>
  );
}
