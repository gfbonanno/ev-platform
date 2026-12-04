import type { Metadata } from "next";
import { PaymentSuccess } from "@/modules/checkout";

export const metadata: Metadata = {
  title: "Pago completado",
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return <PaymentSuccess />;
}
