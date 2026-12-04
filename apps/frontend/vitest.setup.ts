import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// next/font only works inside the Next.js compiler. In tests each font is a
// stub with a CSS variable class, so files that load fonts can be imported.
vi.mock("next/font/google", () => {
  const font = () => ({ className: "font", variable: "font-variable" });
  return { DM_Sans: font, Fraunces: font };
});

// Unmount rendered components after each test so tests stay independent.
afterEach(() => {
  cleanup();
});
