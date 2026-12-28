---
description: Angular store conventions - state library, folder, allowed dependencies
paths:
  - "**/*.store.ts"
  - "**/+store/**/*.ts"
---

# Angular - Stores

Frontend only. Store isolation is in the global `architecture.md`; state exposure is in the class rules of the Angular tier.

- Use the state approach the feature already has (NgRx, NGXS or a signal store). Never introduce a second one.
- Use the project's existing store folder and file names.
- A signal store may inject `core/` API classes. That is its only upstream dependency.
- It converts each DAO with a converter before setting state. State and public members use VOs only.
