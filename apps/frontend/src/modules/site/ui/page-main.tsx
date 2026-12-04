import type { ComponentProps } from "react";
import { MAIN_CONTENT_ID } from "./skip-link";

/**
 * The <main> of every page. It is the skip link target. tabIndex -1 lets
 * the browser move keyboard focus to it after the jump.
 */
export function PageMain(props: Omit<ComponentProps<"main">, "id">) {
  return <main id={MAIN_CONTENT_ID} tabIndex={-1} {...props} />;
}
