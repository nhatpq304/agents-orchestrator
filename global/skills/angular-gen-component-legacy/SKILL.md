---
name: angular-gen-component-legacy
description: Generate a legacy Angular (16 and below) component, directive, or pipe. Use when creating any new presentational or container component in legacy projects. Targets Angular 16 and below; do not use in Angular 17+ projects.
---

Generate a complete Angular component, directive or pipe for: $ARGUMENTS

## Authority

Follow the project's rule set exactly. Read any of these sources that
is not already in context; skip one that does not exist in the project:

- `~/.claude/rules-legacy/angular-class-legacy.md` - class shape, member ordering, lifecycle, DI, subscription management
- `~/.claude/rules-legacy/angular-component-legacy.md` - decorator, `@Input()`/`@Output()`, host, setter-based coerced inputs, forms, routing
- `~/.claude/rules-legacy/template-legacy.md` - structural directives, attribute ordering, bindings
- `.claude/rules/angular/` in the start folder, if it exists - shared Angular rules: read the files that match the output. Project rules win over them
- `@.claude/rules/angular.md` - project selector prefixes, project tokens, dialog base directive, async validators, coerced inputs
- `@.claude/rules/reactive.md` - project-specific reactive patterns (if defined)
- `@.claude/rules/naming.md` - reactive `$` suffix, helper suffixes
- `@.claude/rules/typescript.md` - utility types, import discipline

## Output

Produce exactly the files for the requested type - no more, no less:

- **Component:** `{feature-name}.component.ts`, `{feature-name}.component.html`, `{feature-name}.component.scss`
- **Directive:** `{feature-name}.directive.ts`
- **Pipe:** `{feature-name}.pipe.ts`

Do NOT create an `index.ts` barrel.

Infer the target workspace project (and thus selector prefix) from the file path in $ARGUMENTS.
Include only the members the feature actually needs - do not pad with unused lifecycle hooks,
subjects, or example host bindings.

## Report

Create the files in the project. Do not print their contents. Then list the files created and any assumptions made (e.g. inferred selector prefix, inferred role).
