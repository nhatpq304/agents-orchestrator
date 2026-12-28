---
description: TypeScript/JavaScript identifier naming - casing, arrow function constants, base class format
paths:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.jsx"
---

# TypeScript - Naming

For universal naming principles (functions start with verbs, booleans prefixed with `is`/`has`, self-explanatory identifiers), see `coding.md`.

## Identifiers

- **Identifiers**: camelCase.
- **Value constants**: a module-level `const` holding a non-function value is PascalCase (`DefaultZoom`, `ProjectStatus`). Local bindings and mutable module-level variables stay camelCase.

## Arrow Function Constants

- Arrow function constants use `verb+ing` + `Func` suffix.
  `export const evaluatingScoresFunc = () => { ... }`

## Base Classes

For files and classes that serve as a base for extension only:

- File: `{feature}-base.{type}.ts` - e.g. `logger-base.service.ts`
- Class: `{Feature}Base{Type}` - e.g. `LoggerBaseService`
