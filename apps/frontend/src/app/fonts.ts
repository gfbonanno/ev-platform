import { DM_Sans, Fraunces } from "next/font/google";

// next/font downloads the fonts at build time and serves them from our own
// domain, so there is no request to Google and no layout shift.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  display: "swap",
});

/** The classes that define the font variables. Put them on <html>. */
export const fontVariables = `${fraunces.variable} ${dmSans.variable}`;
