# {Project Name} - Legacy Angular Project

> **Angular version: X.Y** *(replace X.Y with the exact major.minor - e.g. 13, 14.0, 14.2, 15, 16)*

Replace `{Project Name}` with the actual project name. Copy this file to the project as `{project-root}/.claude/CLAUDE.md` (or `{project-root}/CLAUDE.md`) when setting up a legacy Angular project (Angular 16 and below).

## Legacy Rule Imports

The legacy Angular rule files (`~/.claude/rules-legacy/`) do not auto-load - they are opted in here via `@import`.

@~/.claude/rules-legacy/angular-class-legacy.md
@~/.claude/rules-legacy/angular-component-legacy.md
@~/.claude/rules-legacy/template-legacy.md

## Architecture

(Describe the project's architectural conventions here - three-layer, feature modules, etc. Example:)

<!--
- **Presentation Layer**: Components, Directives, Pipes
- **Business Layer**: Services
- **Data Layer**: API classes, Browser Storages
-->

## Project-Local Rules

Project-specific conventions that override or extend the legacy rules live in `.claude/rules/` and are referenced here:

<!--
- Project TypeScript specifics → @.claude/rules/typescript.md
- Project naming specifics    → @.claude/rules/naming.md
- Angular (project)           → @.claude/rules/angular.md
- DAO / VO / Converter / HTTP → @.claude/rules/patterns.md
-->

