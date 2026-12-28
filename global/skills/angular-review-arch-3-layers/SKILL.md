---
name: angular-review-arch-3-layers
description: Review three-layer architecture boundaries (Presentation / Business / Data). Requires a project-local layout declaration at `.claude/angular-arch-3-layers.md`. Targets any Angular project following the three-layer convention, regardless of specific folder names.
disable-model-invocation: true
---

Review the codebase for three-layer architecture violations. Scope: $ARGUMENTS (default: entire app source root, typically `src/app/`).

## Prerequisite - read the project layout

This skill depends on a project-local layout file:

    .claude/angular-arch-3-layers.md

If the file is missing, stop immediately. Report that this skill requires it, and show this format to fill in:

```markdown
# Architecture Layout - {Project Name}

Paths are relative to the repo root.

- DATA_FOLDER: src/app/core/
- MODULES_FOLDER: src/app/modules/
- STORES_FOLDER: src/app/stores/
- SHARED_FOLDER: src/app/shared/
- DAO_MARKER: DAO
- APP_NAMES: []
- SHARED_LIBS: []
```

If present, read it and extract these values before any detection:

- **DATA_FOLDER** - data layer folder path (e.g., `src/app/core/`)
- **MODULES_FOLDER** - feature modules folder (e.g., `src/app/modules/`)
- **STORES_FOLDER** - stores folder (e.g., `src/app/stores/`)
- **SHARED_FOLDER** - shared folder (e.g., `src/app/shared/`)
- **DAO_MARKER** - naming convention for DAO types (e.g., suffix `DAO`)
- **APP_NAMES** - list of app names for monorepo cross-import detection (e.g., `["web-app-1", "web-app-2"]`; empty for a single app)
- **SHARED_LIBS** - list of shared library names consumed only via `public-api.ts` (e.g., `["_common", "_core"]`; may be empty)

All uppercase tokens in Hard rules and Detection patterns below are placeholders - substitute them with the project's values before grep'ing.

## Authority

- `~/.claude/rules/architecture.md` - universal layer boundaries, feature isolation, store isolation
- `@.claude/CLAUDE.md` - this project's architecture summary
- `@.claude/angular-arch-3-layers.md` - this project's physical layout (prerequisite above)
- Any project-local rule files referenced from `@.claude/CLAUDE.md` (e.g., `patterns.md`, `store.md`)

Do NOT restate rules here - defer to them.

## Three-Layer Visual

```
Presentation  ->  VO                   components, directives, pipes
     |
Business      ->  VO                   stores: call services, never see a DAO
     |
              ->  DAO in, VO out       services: call the API classes and convert
     |
Data          ->  DAO                  API classes, browser storages
```

## Hard rules

The invariants this skill checks (each pairs 1:1 with a detection pattern below):

1. A component / directive / pipe NEVER imports directly from DATA_FOLDER
2. A DAO_MARKER type NEVER appears in MODULES_FOLDER, SHARED_FOLDER, or STORES_FOLDER, except inside services and converters. A service calls the API class, converts, and exposes only VOs; a store calls services and never sees a DAO
3. A store NEVER imports from MODULES_FOLDER
4. `HttpClient` is ONLY injected in DATA_FOLDER API classes
5. Raw HTTP responses / untyped JSON NEVER leave DATA_FOLDER
6. Converters MUST be the bridge - DAO -> VO for responses, VO -> PayloadDAO for request bodies, never mapped inline
7. Apps NEVER cross-import from each other (applies only if APP_NAMES has 2+ entries)
8. Shared libraries (SHARED_LIBS) are ONLY consumed via their `public-api.ts` - never deep-imported (applies only if SHARED_LIBS is non-empty)

## Detection patterns

Use grep to find violations. Substitute placeholders with values from the project's layout before running grep. For path-typed placeholders like DATA_FOLDER, use the basename (last segment) when the regex embeds the folder name.

**1. Component / directive / pipe importing from data layer**
Pattern: `from ['"].*<DATA_FOLDER basename>\/.*api['"]` in any `*.component.ts` / `*.directive.ts` / `*.pipe.ts`

**2. DAO type leaking outside data layer**
Pattern: `grep -nE '[A-Za-z0-9_]*DAO_MARKER\b'` in any `*.ts` / `*.html` file outside DATA_FOLDER, skipping `*.converter.ts` and `*.spec.ts`. In a `*.store.ts`, every hit is a violation. In a `*.service.ts`, a hit is a violation only when the type is in a `public` member's type, parameters or return type

**3. Store importing from modules folder**
Pattern: `from ['"].*<MODULES_FOLDER basename>\/` in any `*.store.ts`

**4. `HttpClient` injected outside data layer**
Pattern: `inject(HttpClient)` or `HttpClient` in constructor outside DATA_FOLDER

**5. Raw or untyped response leaving the data layer**
Pattern: `grep -nE '\.(get|post|put|patch|delete)(\(|<(any|unknown|object|Object)>)|Observable<(any|unknown|object|Object|HttpResponse<)'` in DATA_FOLDER. Read each hit: only `HttpClient` calls and API method return types count. A call with no type argument is fine when the method returns `Observable<void>`

**6. Conversion outside a converter**
No single pattern. In each `*.service.ts` that check 2 hits, read where the DAO is mapped: building a VO or PayloadDAO inline (e.g. `map(dao => ({ ... }))`) instead of calling a `*Converter` function is a violation

**7. Cross-app import** - skip if APP_NAMES has fewer than 2 entries
For each pair (a, b) of distinct entries in APP_NAMES:
Pattern: `from ['"].*<a>` inside `<b>/`, and `from ['"].*<b>` inside `<a>/`

**8. Deep import bypassing a shared library's `public-api.ts`** - skip if SHARED_LIBS is empty
Pattern: `grep -nE "from ['\"]([^'\"]*/)?(<SHARED_LIBS joined by |>)/"` in any app file, then drop the allowed ones with `grep -vE "/public-api(\.ts)?['\"]"`. Every remaining hit is a violation

## Output format

Group findings by violation type:

```
[VIOLATION TYPE] - Brief description
  File: path/to/file.ts:LINE
  Detail: what was found and why it breaks the boundary
  Fix: concrete suggestion
```

At the end:

```
--- Architecture Review Summary ---
Layer violations: N
Files scanned: X
Clean: yes / no
```

If no violations found:

```
No architecture violations found. Layer boundaries are clean.
```
