# Angular Workspace Setup with Claude Code

This document describes a structured Claude Code (Anthropic's CLI assistant) setup tailored for Angular workspaces. The setup pairs global tooling at `~/.claude/` with project-local configuration at `{project}/.claude/`. Together they apply consistent coding conventions, layer-architecture invariants, and code generators when Claude assists with development tasks across projects.

## Contents

1. [Layout](#layout)
2. [Templates](#templates)
3. [Prerequisites](#prerequisites)
4. [Project-Local Layout](#project-local-layout)
5. [How Auto-loading Works](#how-auto-loading-works)
6. [Daily Use](#daily-use)
7. [Maintenance](#maintenance)
8. [Bootstrapping a New Angular Project](#bootstrapping-a-new-angular-project)
9. [Troubleshooting](#troubleshooting)

## Layout

```
~/.claude/
├── CLAUDE.md                          (global instructions)
├── README.md                          (this document)
├── commands/
│   ├── angular-review-fix.md
│   └── angular-review-legacy-fix.md
├── rules/                             (universal, auto-load, subfolders included)
│   ├── angular/
│   ├── nestjs/
│   ├── styles/
│   └── typescript/
├── rules-modern/                      (Angular 17+, opt-in via @import)
├── rules-legacy/                      (Angular ≤16, opt-in via @import)
├── skills/
│   ├── angular-gen-component/
│   ├── angular-gen-component-legacy/
│   ├── angular-gen-store/
│   ├── angular-gen-store-legacy/
│   ├── angular-gen-converter/
│   ├── angular-review/
│   ├── angular-review-legacy/
│   ├── angular-review-arch-3-layers/
│   ├── nestjs-add-endpoint/
│   ├── nestjs-review/
│   ├── coding-discipline/
│   └── planning-discipline/
├── templates/
│   ├── modern-angular-project.CLAUDE.md
│   └── legacy-angular-project.CLAUDE.md
└── settings.json                      (permissions.deny, permissions.additionalDirectories, model, statusline)

{project}/.claude/
├── CLAUDE.md                          (imports modern Angular rules, lists project rules)
├── angular-arch-3-layers.md           (layout consumed by angular-review-arch-3-layers)
├── rules/                             (project-local rule overrides)
└── settings.local.json                (per-project bash allowlist)
```

## Templates

The two files under `~/.claude/templates/` are copy-paste sources for new Angular projects. They are not loaded automatically.

- **`modern-angular-project.CLAUDE.md`** - project entry point for Angular 17+ workspaces. Imports the modern Angular rules from `~/.claude/rules-modern/`. Use this for any new Angular project on a current version.
- **`legacy-angular-project.CLAUDE.md`** - project entry point for Angular 16 and below. Imports the legacy Angular rules from `~/.claude/rules-legacy/`. Differs from the modern template in template syntax (`*ngIf`, `*ngFor` instead of `@if`, `@for`) and class shape (no signal-based APIs).

## Prerequisites

Before this setup takes effect, the following must exist on the developer's machine.

### 1. Claude Code installation

Install the Claude Code CLI per Anthropic's documentation. The status line script (`statusline-command.sh`) also needs `jq` on the `PATH`; without it, most values are empty.

### 2. Global universal rules at `~/.claude/rules/`

Auto-loaded coding and language conventions:

- `architecture.md`, `coding.md`, `file-naming.md`, `human-writing.md`
- `angular/`: `architecture.md`, `naming.md`, `reactive.md`, `scss.md`, `store.md`, `typescript.md`
- `nestjs/`: `api.md`, `messaging.md`, `persistence.md`, `structure.md`, `testing.md`
- `styles/`: `styles.md`
- `typescript/`: `rxjs.md`, `testing.md`, `typescript-classes.md`, `typescript-naming.md`, `typescript-style.md`, `typescript-types.md`

### 3. Modern Angular rules at `~/.claude/rules-modern/`

Opt-in via each project's `CLAUDE.md`:

- `angular-class.md`, `angular-component.md`, `template.md`

### 4. Global skills at `~/.claude/skills/`

Generators and reviewers for Angular and NestJS work:

- **Modern Angular (17+)** - `angular-gen-component/`, `angular-gen-store/`, `angular-review/`
- **Legacy Angular (≤16)** - `angular-gen-component-legacy/`, `angular-gen-store-legacy/`, `angular-review-legacy/`
- **Version-agnostic** - `angular-gen-converter/`, `angular-review-arch-3-layers/`
- **NestJS** - `nestjs-add-endpoint/`, `nestjs-review/`
- **General** - `coding-discipline/`, `planning-discipline/`

### 5. Global slash commands at `~/.claude/commands/`

- `angular-review-fix.md` - review files modified in the current session against modern Angular rules, and fix the changed lines.
- `angular-review-legacy-fix.md` - same, against legacy Angular rules.

### 6. Global settings at `~/.claude/settings.json`

User-level Claude Code configuration. Expected entries: `permissions.deny` for destructive bash commands, `permissions.additionalDirectories` to pre-approve out-of-project paths (notably `~/.claude/rules-modern/` and `~/.claude/rules-legacy/` so projects that `@import` them don't prompt every session), model preference, status line.

### 7. Verification

In a Claude Code session opened against any project using this setup, the available-skills list (printed at session start) must include the skills listed under [§ 4 Global skills](#4-global-skills-at-claudeskills). Missing entries indicate a missing folder under `~/.claude/skills/`.

## Project-Local Layout

Each project that uses this setup has its own `.claude/` folder with files following this shape:

| File | Purpose |
|------|---------|
| `CLAUDE.md` | Project entry point. Imports modern Angular rules and lists project rule files. |
| `angular-arch-3-layers.md` | Layout declaration consumed by `angular-review-arch-3-layers`. |
| `rules/` | Project-local rule files. Each carries frontmatter with `description:` and a `paths:` glob. |
| `settings.local.json` | Project-local Claude Code settings. |

### Example

The `acme` workspace illustrates one concrete layout:

- `rules/` contains: `angular.md`, `i18n.md`, `naming.md`, `patterns.md`, `reactive.md`, `scss.md`, `store.md`, `typescript.md`.
- Each rule file overrides or extends the global rules with project-specific conventions (selector prefixes, project utility types, i18n mechanism choices).

## How Auto-loading Works

Claude Code applies rules and skills through a few mechanisms. Knowing them helps when editing the setup or troubleshooting why a rule is or isn't firing.

### Rule auto-loading via `paths:`

Rule files carry a `paths:` glob in their frontmatter. When Claude reads or edits a file that matches any of those globs, the rule is loaded into context automatically. Rules without `paths:` (like `coding.md` or `architecture.md`) are loaded for every operation regardless of file type.

### Opt-in via `@import` in CLAUDE.md

A project's `CLAUDE.md` can pull additional rule files into context with `@import` lines (e.g. `@~/.claude/rules-modern/angular-class.md`). These files are loaded when Claude starts a session in the project - independent of which file is being edited. Used for tier-specific rules (modern vs legacy Angular) and project-local conventions.

### Precedence on conflict

The global `CLAUDE.md` says **the project-local rule wins** over a global one. Claude Code does not enforce that order: it loads both and may follow either, so avoid conflicts and state an override explicitly. This is how a project encodes its specific conventions on top of the universal defaults - for example, a project's `naming.md` can add an Angular-specific exception that overrides the global naming rule.

### Skills auto-invoke via their `description`

At session start, every skill's `description:` frontmatter is loaded into context. When Claude matches a user request against those descriptions, it invokes the matching skill automatically. To make a new skill discoverable, write a description that names the trigger conditions explicitly (e.g. *"use when creating any new presentational or container component"*).

### Keep files concise

Every rule and `CLAUDE.md` loaded into context costs tokens for each session or matching file edit. Aim to keep individual files under ~200 lines; split larger rule sets across multiple topic-scoped files rather than letting one file expand indefinitely.

## Daily Use

### Generating new code

| Task | Modern (17+) | Legacy (≤16) |
|------|--------------|--------------|
| Create a component, directive, or pipe | `/angular-gen-component` | `/angular-gen-component-legacy` |
| Create a store | `/angular-gen-store` | `/angular-gen-store-legacy` |
| Create a converter (DAO → VO, VO → PayloadDAO, etc.) | `/angular-gen-converter` | `/angular-gen-converter` |

Each skill follows the rules listed in its `Authority` section automatically.

### Reviewing existing code

| Task | Modern (17+) | Legacy (≤16) |
|------|--------------|--------------|
| Review files modified in the current session | `/angular-review-fix` | `/angular-review-legacy-fix` |
| Review specific files | `/angular-review-fix path/to/file.ts` | `/angular-review-legacy-fix path/to/file.ts` |
| Audit the codebase for three-layer architecture violations | `/angular-review-arch-3-layers` | `/angular-review-arch-3-layers` |

The global `~/.claude/CLAUDE.md` requires the appropriate review command (`/angular-review-fix` for modern projects, `/angular-review-legacy-fix` for legacy projects) once, when an Angular code task is finished. It fixes changed lines only and lists other violations.

## Maintenance

### Modify an existing project-local rule

1. Edit the file under `{project}/.claude/rules/`.
2. Verify the frontmatter `paths:` glob still matches the intended file types.
3. The change takes effect on the next Claude Code session in that repository.

### Add a new project-local rule file

1. Create the file under `{project}/.claude/rules/{topic}.md`.
2. Add a frontmatter block with `description:` and `paths:` entries.
3. Add a reference under the `## Project-Local Rules` section in `CLAUDE.md`.

### Update the architecture layout

When the workspace gains a new app, renames a layer folder, or adds a shared library:

1. Edit `{project}/.claude/angular-arch-3-layers.md` to reflect the change.
2. Run `/angular-review-arch-3-layers` to confirm the codebase still satisfies the declared invariants.

### Modify global resources

Global resources at `~/.claude/` are user-level and not committed to project repositories. Changes affect every project on the developer's machine.

## Bootstrapping a New Angular Project

If a new Angular workspace needs this setup:

1. Copy `~/.claude/templates/modern-angular-project.CLAUDE.md` to `{new-project}/.claude/CLAUDE.md` and replace placeholders.
2. To use `/angular-review-arch-3-layers`, create `{new-project}/.claude/angular-arch-3-layers.md` in the format shown in that skill, with the project's folder paths, app names, and shared libraries.
3. Create `{new-project}/.claude/rules/` and add project-local rule files as needed.

## Troubleshooting

### A skill is missing from the session's skill list

**Symptom:** the available-skills list shown at session start does not include one of the `angular-*` skills.

**Cause:** the corresponding folder under `~/.claude/skills/` is missing, or its `SKILL.md` has an invalid frontmatter `name:` field.

**Fix:** verify the folder exists at `~/.claude/skills/{skill-name}/SKILL.md` and that its frontmatter `name:` matches the folder name. Restart the Claude Code session.

### A rule does not appear to apply

**Symptom:** Claude generates or accepts code that violates a rule documented in `{project}/.claude/rules/`.

**Cause:** the rule file's frontmatter `paths:` glob does not match the file being edited, so the rule was never loaded into context.

**Fix:** open the rule file. Confirm the `paths:` glob covers the extension and folder of the file being edited (e.g., `src/**/*.component.ts`). If the glob is correct but the rule still does not apply, restart the session.

### `/angular-review-arch-3-layers` fails with a missing-layout error

**Symptom:** the skill stops immediately and asks for `.claude/angular-arch-3-layers.md`.

**Cause:** the layout declaration is missing.

**Fix:** create `{project}/.claude/angular-arch-3-layers.md` in the format the skill shows, and fill in folder paths, type markers, app names, and shared library names.

### Every session prompts to access `~/.claude/rules-*` directories

**Symptom:** at the start of each Claude Code session in a project, the harness asks for permission to read files under `~/.claude/rules`, `~/.claude/rules-modern`, or `~/.claude/rules-legacy`.

**Cause:** the harness treats paths outside the project's working directory as untrusted by default, and the global rule directories aren't pre-approved.

**Fix:** add a `permissions.additionalDirectories` array to `~/.claude/settings.json` listing the rule paths the project's `CLAUDE.md` imports, then restart the session.

```json
"permissions": {
  "additionalDirectories": [
    "~/.claude/rules",
    "~/.claude/rules-legacy",
    "~/.claude/rules-modern"
  ]
}
```

### A bash command is blocked

**Symptom:** Claude attempts a bash command and the harness denies it.

**Cause:** the command appears in `permissions.deny` (global `~/.claude/settings.json`) or is absent from `permissions.allow` (project `{project}/.claude/settings.local.json`).

**Fix:** review the relevant settings file and adjust. Destructive operations (e.g. `rm -rf`, `git push --force`, `git reset --hard`) are denied globally by design - confirm the operation is necessary before unblocking.

### Claude does not run `/angular-review-fix` (or `/angular-review-legacy-fix`) at the end of a task

**Symptom:** an Angular code task finishes but the review command is not invoked.

**Cause:** the requirement is a soft instruction in `~/.claude/CLAUDE.md`, not an enforced hook. Claude can drift on long tasks.

**Fix:** invoke the appropriate command manually (`/angular-review-fix` for modern Angular 17+ projects, `/angular-review-legacy-fix` for legacy ≤16 projects). If drift is a recurring issue, configure a Claude Code hook in `~/.claude/settings.json` to enforce it.
