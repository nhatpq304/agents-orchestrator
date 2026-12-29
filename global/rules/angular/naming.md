---
description: Angular naming - selectors, boolean inputs, helper files, reactive variables
paths:
  - "**/*.component.ts"
  - "**/*.directive.ts"
  - "**/*.store.ts"
  - "**/*frontend*/**/*.utils.ts"
---

# Angular - Naming

Frontend only. General rules are in the global `coding.md` and `typescript-naming.md`.

## Selectors

- Take the `prefix` from the nearest `project.json` above the file, or from `angular.json`. Look it up; never guess.
- Components are kebab-case elements (`{prefix}-flight-grid`). Directives are camelCase attributes, with the prefix in camelCase too (`[{prefix}FlightGrid]`).
- **Overrides:** in a workspace with several apps, the project's `.claude/rules/projects/` may hold one override file per app. It wins over `project.json`. It loads when a file in that app is read or edited with the file tools; otherwise check the folder before naming a selector.
- If an app's ESLint config disagrees with its `project.json`, use the ESLint prefix and add an override file for that app.
- Generators read `project.json`, so check the selector of any generated component in an app with an override.
- Do not change either config or rename existing selectors unless asked.

## Other Names

- **Boolean inputs** start with `is` or `has`, or are a past participle such as `disabled`.
- **Helper functions** go in `*.utils.ts`, data transformations in `*.converter.ts`.
- **Reactive variables** (Observables, Subjects, `signal()`, `computed()`, `linkedSignal()`, `toSignal()`) end in `$`. In a project that does not suffix signals, follow the project.
- **Component API members** (`input()`, `output()`, `model()` and query signals) never end in `$`.
