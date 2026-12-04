import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import {
  buildRootMetadata,
  loadSiteConfig,
  SiteFooter,
  SkipLink,
} from "@/modules/site";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from our own
// domain, so there is no request to Google and no layout shift.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
});

export const metadata: Metadata = buildRootMetadata(loadSiteConfig());

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SkipLink />
        <div className="flex flex-1 flex-col">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
