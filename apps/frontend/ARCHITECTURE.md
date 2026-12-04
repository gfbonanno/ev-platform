# Frontend architecture

The frontend is a modular monolith. Each business area is a module with clean architecture layers inside it. Shared, generic code lives outside the modules.

## Folders

```
src/
  app/                    Next.js routing only: pages, layouts, metadata
  modules/
    <module>/             One business area, for example "products"
      domain/             Types, rules and repository ports. Plain TypeScript.
      application/        Use cases that coordinate the domain. Plain TypeScript.
      infrastructure/     Port implementations: static data now, the API later
      ui/                 React components for this module
      index.ts            Public API of the module
  shared/
    ui/                   Design system components with no business knowledge
    lib/                  Generic helpers
```

## Dependency rule

Dependencies point inward, toward the domain.

| Layer | Can import |
| --- | --- |
| `app/` | `@/modules/<name>` (public API only), `@/shared/*` |
| `modules/<m>/ui` | its own `application` and `domain`, `@/shared/*`, other modules through `@/modules/<name>` |
| `modules/<m>/infrastructure` | its own `domain` |
| `modules/<m>/application` | its own `domain` |
| `modules/<m>/domain` | nothing outside the domain |
| `shared/` | nothing from `app/` or `modules/` |

ESLint enforces these rules with `no-restricted-imports` in `eslint.config.mjs`. If `pnpm lint` fails with a boundary message, move the code to the correct layer. Do not disable the rule.

Inside a module, use relative imports. From outside a module, import only from `@/modules/<name>`.

## How SOLID applies

- Single responsibility: a component or function does one job. A page composes sections. A section renders one part of the page.
- Open/closed: components take variants through props. You add a variant without changes to the callers.
- Liskov substitution: a design system component accepts the props of the native element it wraps. You can use `Button` where you use `<button>`.
- Interface segregation: props stay small. A section receives only the data it renders, not the whole product.
- Dependency inversion: use cases depend on a repository port in `domain/`. The `infrastructure/` layer implements it. The data source can change from a static file to the NestJS API, and the UI does not change.

## Comparison with Spring

| Here | Spring and Kotlin |
| --- | --- |
| `domain/` types and ports | Entities and repository interfaces |
| `application/` use cases | `@Service` classes |
| `infrastructure/` | Repository implementations, HTTP clients |
| `ui/` and `app/` | Controllers and views |
| `index.ts` | The public package of a Gradle module |

## Tests

You run the tests with `pnpm --filter frontend test`. Vitest and Testing Library test components through what the user sees: roles, labels and text. Test files sit next to the code, as `<name>.test.ts` or `<name>.test.tsx`.

## Languages

The site is in English (`en`, the default) and Czech (`cs`). Every page lives under `app/[lang]/`, so the URL carries the language: `/en/courses/<slug>/`, `/cs/thank-you/`.

- The `i18n` module holds the locales, `localizedPath()`, `formatMessage()` and the `LanguageSwitcher`.
- The interface texts are static JSON dictionaries in `modules/i18n/infrastructure/dictionaries/`. English is the reference. A test makes sure that every language has the same keys.
- To add a text, add its key to `en.json` and `cs.json`, then read it from `getDictionary(locale)` in the page and pass it down as a prop.
- Components do not read the dictionary themselves. The page gives each one only the texts it shows.
- `/` redirects to `/en/` with a meta refresh. `app/global-not-found.tsx` shows the 404 page in both languages, because a static site cannot know the language of an unknown URL.
