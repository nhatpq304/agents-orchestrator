# {Project Name} - Modern Angular Project

> **Angular version: 17+** *(replace with the exact major - e.g. 17, 18, 19, 20)*

Replace `{Project Name}` with the actual project name. Copy this file to the project as `{project-root}/.claude/CLAUDE.md` (or `{project-root}/CLAUDE.md`) when setting up a new modern Angular project.

## Modern Rule Imports

The modern Angular rule files are loaded into this project's context via `@import`. Without these imports, only the universal global rules (TypeScript, RxJS, styles, etc.) would load - not the Angular 17+ class/component/template rules.

@~/.claude/rules-modern/angular-class.md
@~/.claude/rules-modern/angular-component.md
@~/.claude/rules-modern/template.md

## Architecture

Describe the project's architectural conventions here - three-layer, feature modules, etc. Sample (uncomment and adapt):

<!--
Strictly enforce the Three-Layer Architecture:
- **Presentation Layer**: Components, Directives, Pipes - communicate via **VO** (`.model.d.ts`)
- **Business Layer**: Services call the API classes, convert **DAO** (`.dao.d.ts`) to **VO** and expose only VOs; Stores call Services and never use a DAO
- **Data Layer**: API classes, Browser Storages - communicate via **DAO**
-->

## Project-Local Rules

Project-specific conventions that override or extend the global rules live in `.claude/rules/` and are referenced here:

<!--
- Project TypeScript specifics → @.claude/rules/typescript.md
- Project naming specifics    → @.claude/rules/naming.md
- Angular (project)           → @.claude/rules/angular.md
- DAO / VO / Converter / HTTP → @.claude/rules/patterns.md
-->

## Available Skills

<!--
- Generating a component → use gen-component skill
- Writing a DAO-to-VO converter → use gen-converter skill
-->
