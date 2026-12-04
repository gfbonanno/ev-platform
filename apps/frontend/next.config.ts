import type { NextConfig } from "next";

/*
 * The site is a static export: `next build` writes plain HTML, CSS and JS to
 * out/, and any static host can serve it (GitHub Pages now).
 * Static exports do not support Cache Components and Partial Prefetching.
 *
 * BASE_PATH is the URL prefix when the site does not live at the domain root,
 * for example "/ev-platform" on GitHub Pages. Locally it is empty.
 */
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
