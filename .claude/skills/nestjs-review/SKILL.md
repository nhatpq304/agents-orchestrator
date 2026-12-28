---
name: nestjs-review
description: Review NestJS backend code against the project's rules, the shared NestJS rules and the global rules. Use for "review this backend change", or on your own NestJS changes before finishing. Not for Angular code.
---

# Review NestJS code

Review the files in `$ARGUMENTS`. If none are given, review the backend files changed on the current branch, including uncommitted ones.

## Rules to apply

Read these first. Where they disagree, the higher one wins:

1. The project's `CLAUDE.md` and `.claude/rules/`, except files marked "Frontend only".
2. `.claude/rules/nestjs/` in the start folder: `structure.md` always, the others by file type.
3. `~/.claude/rules/`: `nestjs/backend-structure.md`, `architecture.md`, `coding.md`, `typescript/testing.md` and `typescript/typescript-*.md`.

An existing backend that follows another layout is not a violation.

## Look for, in this order

1. **Access:** a route without the guards its neighbours have; a record returned without an ownership or tenant check; a user id taken from input.
2. **Injection:** SQL, column names or sort directions built from input.
3. **Lost data:** a field dropped between DTO, use case and query; two writes without a transaction; an event published before commit; a caught and ignored error.
4. **Migrations:** an edited old migration; a `NOT NULL` column without a default or backfill; an entity that no longer matches.
5. **Input:** a missing validator, an unbounded list, a wrongly converted boolean.
6. **Load:** a query per row, an unpaged list, a filter without an index.
7. **Contract:** a breaking change to a response, message or event, with callers not updated.
8. **Structure:** business rules in a controller or repository; a helper that takes a service.
9. **Tests:** a new rule or error case without one.

## Report

For each finding, trace the code far enough to be sure. Drop anything you cannot support.

- `path:line`, the problem, the input or state that triggers it, and the fix.
- Most severe first. Mark problems that were there before the change as existing.
- If there are none, say so and name what was checked.

Change code only when asked to fix, or when reviewing your own changes.
