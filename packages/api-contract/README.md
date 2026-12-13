# API contract

This package holds the OpenAPI contract between the frontend and the backend. You write the contract first. The code uses the Zod schemas and types that Orval generates from it.

## Files

```
openapi/
  openapi.yaml      Root document. It lists the paths.
  paths/            One file per resource, for example contact-requests.yaml.
  schemas/          Request and response bodies.
src/generated/      Zod schemas from Orval. Never edit these files by hand.
src/index.ts        Public API: the generated schemas and their types.
```

## Change the contract

1. Edit the YAML files in `openapi/`.
2. Run `pnpm --filter @ev-platform/api-contract lint`. Redocly makes sure that the contract is valid.
3. Run `pnpm --filter @ev-platform/api-contract generate`. Orval writes `src/generated`.
4. Run `pnpm --filter @ev-platform/api-contract build`. The backend imports the build output.
5. Commit the YAML and the generated files together.

CI runs `check:generated`. If the generated files do not match the YAML, CI fails.
