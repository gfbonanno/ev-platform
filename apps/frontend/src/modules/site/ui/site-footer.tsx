import { Container } from "@/shared/ui";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="py-8">
      <Container className="flex flex-col items-center justify-between gap-3 md:flex-row">
        <Logo />
        <p className="text-caption">
          © 2026 Emily-Viktoria · Aviso legal · Privacidad
        </p>
      </Container>
    </footer>
  );
}
