---
name: angular-gen-store
description: Generate a global application store for modern Angular (17+) projects. Use when adding truly global state that must survive route changes or be shared across unrelated feature modules. Targets Angular 17+; do not use in Angular 16 or below projects.
---

Generate a store for: $ARGUMENTS

## Authority

Follow the project's rule set exactly. Read any of these sources that
is not already in context; skip one that does not exist in the project:

- `~/.claude/rules-modern/angular-class.md` - DI, lifecycle, state exposure, mutation naming, member ordering
- `~/.claude/rules/architecture.md` - store isolation
- `~/.claude/rules/typescript/rxjs.md` - Subject/Observable exposure pattern
- `.claude/rules/angular/` in the start folder, if it exists - shared Angular rules: read the files that match the output. Project rules win over them
- `@.claude/rules/store.md` - store folder, allowed upstream dependencies
- `@.claude/rules/reactive.md` - signals, `takeUntilDestroyed`
- `@.claude/rules/naming.md` - reactive `$` suffix, helper suffixes
- `@.claude/rules/typescript.md` - utility types, import discipline

## Output

Produce these files:

- `{feature}.store.ts`
- `{feature}.model.ts` (or `.model.d.ts` where the project already uses that extension)

Place the store under `stores/` (the project's stores folder). Skip generating the
model file if the VO type already exists in the project.

Include only the state and mutation methods the feature actually needs - do not pad
with example signals or placeholder methods.

## Scope check - ask before generating

If the state described in $ARGUMENTS sounds route-scoped (only needed within one feature
module), pause and warn:

> This state may belong in the module, not the store. Stores are for state that survives
> route changes or is shared across unrelated modules. Do you want to proceed?

## Report

Create the files in the project. Do not print their contents. Then list the files created and the public API surface (readable signals/observables + mutation methods).