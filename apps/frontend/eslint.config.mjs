import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * Architecture boundaries (see ARCHITECTURE.md).
 * ESLint does not merge "no-restricted-imports" across config blocks: the
 * last matching block wins. So each layer lists all the rules it inherits.
 */
const noApp = {
  group: ["@/app", "@/app/*"],
  message: "Only Next.js routing lives in app/. Nothing may import from it.",
};
const noModules = {
  group: ["@/modules", "@/modules/*"],
  message: "shared/ is generic. It must not depend on a module.",
};
const noModuleInternals = {
  group: ["@/modules/*/*"],
  message:
    "Import a module only through its public API: @/modules/<name>. Inside a module, use relative imports.",
};
const noFramework = {
  group: ["react", "react-dom", "react/*", "next", "next/*"],
  message: "domain/ and application/ are plain TypeScript, with no framework.",
};
const noUi = {
  group: ["@/shared/*", "../ui", "../ui/*"],
  message: "domain/ and application/ must not depend on UI code.",
};
const noInfrastructure = {
  group: ["../infrastructure", "../infrastructure/*"],
  message: "Depend on the repository port in domain/, not on its implementation.",
};
const noApplication = {
  group: ["../application", "../application/*"],
  message: "domain/ is the core. It must not depend on application/.",
};

const restrict = (...patterns) => ({
  "no-restricted-imports": ["error", { patterns }],
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { files: ["src/app/**"], rules: restrict(noModuleInternals) },
  { files: ["src/shared/**"], rules: restrict(noApp, noModules) },
  { files: ["src/modules/**"], rules: restrict(noApp, noModuleInternals) },
  {
    files: ["src/modules/*/application/**"],
    rules: restrict(noApp, noModuleInternals, noFramework, noUi, noInfrastructure),
  },
  {
    files: ["src/modules/*/domain/**"],
    rules: restrict(
      noApp,
      noModuleInternals,
      noFramework,
      noUi,
      noInfrastructure,
      noApplication,
    ),
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
