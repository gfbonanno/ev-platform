import { PageMain, SiteHeader } from "@/modules/site";
import { ButtonLink, Eyebrow } from "@/shared/ui";

/**
 * The page after a payment. Until Stripe is integrated, the purchase card
 * links here directly.
 */
export function PaymentSuccess() {
  return (
    <div className="bg-dawn flex flex-1 flex-col">
      <SiteHeader />
      <PageMain className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="flex max-w-[560px] flex-col items-center gap-5 rounded-lg bg-surface-000 p-12 text-center shadow-lift">
          <span
            aria-hidden="true"
            className="h-12 w-24 rounded-t-full bg-sun-400"
          />
          <Eyebrow className="text-success">Pago completado</Eyebrow>
          <h1 className="text-h1">
            ¡Bienvenida! <em className="text-brand-600">Ya tienes tu plaza.</em>
          </h1>
          <p className="text-lead">
            Te hemos enviado un email con el acceso y los próximos pasos. El
            recibo de Stripe llegará por separado.
          </p>
          <ButtonLink href="/">Volver al inicio</ButtonLink>
        </div>
      </PageMain>
    </div>
  );
}
