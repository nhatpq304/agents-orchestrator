---
name: angular-gen-converter
description: Generate a converter function between data-layer and presentation-layer types - DAO → VO (API responses), VO → PayloadDAO (POST/PUT bodies), or any other direction defined in the project's converter conventions.
---

Generate a converter for: $ARGUMENTS

## Authority

Follow the project's rule set exactly. Read any of these sources that
is not already in context; skip one that does not exist in the project:

- `~/.claude/rules/typescript/typescript-types.md` - explicit return types, strict typing
- `~/.claude/rules/coding.md` - pure helpers, naming
- `.claude/rules/angular/` in the start folder, if it exists - shared Angular rules: read the files that match the output. Project rules win over them
- `@.claude/rules/patterns.md` - DAO / VO / PayloadDAO / Converter conventions (file naming, `type` vs `interface`, export rules, function naming)
- `@.claude/rules/naming.md` - helper file suffixes
- `@.claude/rules/typescript.md` - utility types, import discipline

## Output

Produce these files:

- `{source}-to-{target}.converter.ts`
- The source type file, if it does not already exist
- The target type file, if it does not already exist

All type-file naming (DAO, PayloadDAO, VO/Model) follows `@.claude/rules/patterns.md`, including whether type
files end in `.ts` or `.d.ts`. Without that file, match the project's existing files.
Skip generating any type file that already exists in the project.

## Generation guidance

- Handle nullable / optional fields explicitly in the converter body - never assume a field is present without checking.
- For VO → PayloadDAO conversions, drop fields the server doesn't accept; never carry presentation-only state into the request body.

## Report

Create the files in the project. Do not print their contents. Then list the files created and any fields that required assumptions (nullable handling, renamed fields, type coercions, dropped VO fields).