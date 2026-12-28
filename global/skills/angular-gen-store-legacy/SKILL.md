---
name: angular-gen-store-legacy
description: Generate a global application store for legacy Angular (16 and below) projects. Use when adding truly global state that must survive route changes or be shared across unrelated feature modules. Targets Angular 16 and below; do not use in Angular 17+ projects.
---

Generate a store for: $ARGUMENTS

## Authority

Follow the project's rule set exactly. Read any of these sources that
is not already in context; skip one that does not exist in the project:

- `~/.claude/rules-legacy/angular-class-legacy.md` - DI, lifecycle, state exposure, mutation naming, subscription pattern for the Angular version, member ordering
- `~/.claude/rules/architecture.md` - store isolation
- `~/.claude/rules/typescript/rxjs.md` - Subject/Observable exposure pattern
- `.claude/rules/angular/` in the start folder, if it exists - shared Angular rules: read the files that match the output. Project rules win over them
- `@.claude/rules/store.md` - file/class naming, folder, allowed upstream dependencies, providedIn root
- `@.claude/rules/reactive.md` - project-specific reactive patterns (if defined)
- `@.claude/rules/naming.md` - reactive `$` suffix, helper suffixes
- `@.claude/rules/typescript.md` - utility types, import discipline

## Output

Produce these files:

- `{feature}.store.ts`
- `{feature}.model.ts` (or `.model.d.ts` where the project already uses that extension)

Place the store under the project's stores folder (per `@.claude/rules/store.md`). Skip generating the
model file if the VO type already exists in the project.

Include only the state and mutation methods the feature actually needs - do not pad
with example subjects or placeholder methods. Add subscription teardown only
if the store subscribes to long-lived observables internally; pure state holders (the common
case) don't need it.

## Scope check - ask before generating

If the state described in $ARGUMENTS sounds route-scoped (only needed within one feature
module), pause and warn:

> This state may belong in the module, not the store. Stores are for state that survives
> route changes or is shared across unrelated modules. Do you want to proceed?

## Report

Create the files in the project. Do not print their contents. Then list the files created and the public API surface (Observables + mutation methods).
