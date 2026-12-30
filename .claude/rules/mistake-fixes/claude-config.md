---
description: Changing Claude rules and skills - references, path globs, scope, examples
paths:
  - "**/.claude/**"
  - "global/**"
  - "**/CLAUDE.md"
---

# Mistake Fixes - Claude Config

## Before moving a rule file: list every reference

Rules, skills, agents and `CLAUDE.md` files name each other by path, and a stale path fails silently. Search for the old path first, so the move and the updates are one change. Cover the whole repo, its `global/` copy and `~/.claude/`, not only the folder you changed. Include hidden folders.

```bash
# Before moving rules/backend/ to rules/nestjs/, and again after: it should find nothing
grep -rn "rules/backend" . ~/.claude --include='*.md' --include='*.json' --exclude-dir=.git --exclude-dir=node_modules
```

## Before saving a `paths` glob: test it on real files

A glob must match the files of its own stack and none of the others. Two stacks often share a suffix: Angular and NestJS both have `*.guard.ts` and `*.service.ts`.

```yaml
# Wrong for a NestJS rule: also loads for Angular guards
paths:
  - "**/*.guard.ts"

# Right: limited to backend folders
paths:
  - "**/backend/**/*.guard.ts"
  - "**/gateway/**/*.guard.ts"
```

List what it matches in a real project and look for files from the wrong stack:

```bash
git -C projects/<name> ls-files --recurse-submodules ':(glob)**/*.guard.ts'
```

## Before merging a rule into a file: check the section's scope

When a section starts with a limit such as "New backends only", a rule moved above that line applies to everything. After merging, read the file from the top and check that each rule still has the scope it had before.

## Before adding an example to a rule or skill: test it or use placeholders

Agents follow examples as if they were facts. Run the example first, also when you expand one that was already there. If it only shows a format, use placeholders such as `<command that works>`, so nobody reads it as advice.
