---
description: Angular three-layer architecture - DAO, VO, converters, utils, HTTP data layer
paths:
  - "**/*.dao.ts"
  - "**/*.dao.d.ts"
  - "**/*frontend*/**/*.model.ts"
  - "**/*frontend*/**/*.model.d.ts"
  - "**/*frontend*/**/*.converter.ts"
  - "**/*frontend*/**/*.utils.ts"
  - "**/*frontend*/**/src/app/core/**/*.ts"
---

# Angular - Architecture

Frontend only. Builds on the global `architecture.md` (layer boundaries, feature isolation) and `coding.md` (function purity).

## When This Applies

- **New projects, and existing ones that already have `*.dao.ts` or `*.dao.d.ts` files:** follow this file.
- **Other existing projects:** follow the surrounding code. Do not introduce DAO/VO layers unless asked.

## Types per Layer

| | DAO (data layer) | VO (presentation layer) |
|---|---|---|
| Purpose | The shape on the wire | The shape the UI uses |
| File | `{entity}.dao.ts`, `{entity}-details.dao.ts`, `{entity}.{method}-payload.dao.ts` | `{noun}.model.ts` |
| Name | `{Entity}DAO`, `{Entity}DetailsDAO`, `{Entity}{Method}PayloadDAO` | `{Noun}Model` |
| Form | exported `type`, every field `readonly` | exported `type` |

Keep the extension (`.ts` or `.d.ts`) the project already uses; a new project uses `.ts`. In existing `.dao.d.ts` files, follow the file on whether types are exported.

## Converters and Utils

- A converter is an exported pure function in `{source}-to-{target}.converter.ts`, named `{sourceToTarget}`.
- Functions in `*.converter.ts` and `*.utils.ts` never take a service, store or token as a parameter.
- Return the raw translation key from a helper and translate it in the template or a reactive stream.
- Put an extracted utility in the most general scope that fits, after checking the project's shared libs for an existing one.

## HTTP

- API classes live in `core/` and are the only place that injects `HttpClient` or calls `httpResource`.
- Use `httpResource` for reads only, and do not introduce it while the installed Angular version marks it `@experimental`.
- They return DAO types, never a raw `HttpResponse` or untyped JSON.
- Convert DAO to VO in the service or store that calls the API class, before data reaches a component. Never import a DAO in the presentation layer.
