---
name: angular-gen-component
description: Generate a modern Angular (17+) component, directive, or pipe. Use when creating any new presentational or container component in modern projects. Targets Angular 17+; do not use in Angular 16 or below projects.
---

Generate a complete Angular component, directive or pipe for: $ARGUMENTS

## Authority

Follow the project's rule set exactly. Read any of these sources that
is not already in context; skip one that does not exist in the project:

- `~/.claude/rules-modern/angular-class.md` - class shape, member ordering, lifecycle
- `~/.claude/rules-modern/angular-component.md` - decorator, `input()`/`output()`, host, coerced inputs
- `~/.claude/rules-modern/template.md` - control flow, attribute ordering, bindings
- `.claude/rules/angular/` in the start folder, if it exists - shared Angular rules: read the files that match the output. Project rules win over them
- `@.claude/rules/angular.md` - project selector prefixes, project tokens, `StrOrBool`/`StrOrNum`
- `@.claude/rules/reactive.md` - signals, `takeUntilDestroyed`
- `@.claude/rules/naming.md` - reactive `$` suffix, helper suffixes
- `@.claude/rules/typescript.md` - utility types, import discipline, query-signal exception

## Output

Produce exactly the files for the requested type - no more, no less:

- **Component:** `{feature-name}.component.ts`, `{feature-name}.component.html`, `{feature-name}.component.scss`
- **Directive:** `{feature-name}.directive.ts`
- **Pipe:** `{feature-name}.pipe.ts`

Do NOT create an `index.ts` barrel.

Infer the target workspace project (and thus selector prefix) from the file path in $ARGUMENTS.
Include only the members the feature actually needs - do not pad with unused lifecycle hooks,
subjects, derived signals, or example host bindings.

## Report

Create the files in the project. Do not print their contents. Then list the files created and any assumptions made (e.g. inferred selector prefix, inferred layer).