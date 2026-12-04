import "../globals.css";

/**
 * A minimal root layout for "/" only. Every real page lives under /[lang],
 * which has its own root layout with the language.
 */
export default function RedirectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
