import type { EmphasizedHeading } from "../domain/product";

/** Renders a heading text with its emphasized part in granada italics. */
export function EmphasizedText({ before, emphasis, after }: EmphasizedHeading) {
  return (
    <>
      {before}
      <em className="text-brand-600">{emphasis}</em>
      {after}
    </>
  );
}
