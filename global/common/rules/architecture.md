---
description: Cross-cutting architectural invariants - layer boundaries, feature module isolation, store isolation
---

# Architecture

Cross-cutting design rules. These shape the *shape of the whole codebase* and apply regardless of which file you're editing.

## Layer Boundaries

Types must not cross architectural layer boundaries unchanged. Data returned from external systems (HTTP APIs, databases, third-party SDKs) must be converted at the layer boundary into a type owned by the consuming layer. Raw response shapes do not travel freely across the app.

## Feature Module Isolation

Feature modules are self-contained. A feature module must never import from a sibling feature module. If two features need common code, extract it into a shared layer (e.g. `_common/`, `shared/`, `_widgets/`, or equivalent). If two features need to collaborate, do so through a higher-level orchestrator or a shared event bus - never via direct imports.

## Store Isolation

Stores hold only truly global state - state that must survive route changes or be shared across unrelated feature modules. Route-scoped state lives in its feature module, not in a store. A store must never depend on another store, and must never depend on a feature module.

## Package Boundary Imports

Import by relative path *within* a package; cross a package boundary only through the target package's public barrel (its `public-api.ts` / index entry point) - never by a relative path that reaches inside another package, and never use a path alias for same-package references. The barrel is the package's contract; reaching past it couples you to its internals.
