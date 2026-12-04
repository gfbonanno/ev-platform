import type { Metadata } from "next";
import { NotFoundView } from "@/modules/site";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

/** Shown for unknown URLs and when a page calls notFound(). */
export default function NotFound() {
  return <NotFoundView />;
}
