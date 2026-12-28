---
description: NestJS backend folder structure - one folder per feature, folders named after the file suffix, module boundaries
paths:
  - "**/*.controller.ts"
  - "**/*.dto.ts"
  - "**/*.entity.ts"
  - "**/backend/**/*.ts"
  - "**/data-api/**/*.ts"
  - "**/gateway/**/*.ts"
  - "**/app/service/src/**/*.ts"
  - "**/*-engine/src/**/*.ts"
  - "**/*backend-common/src/**/*.ts"
---

# Backend Structure (NestJS)

NestJS only: ignore this file for frontend code.

## When This Applies

- **New backends, and existing ones that already use this layout**: follow this file.
- **Existing backends with another layout**: follow the surrounding code. Do not restructure them unless asked.

## Layout

One folder per feature. Inside it, one folder per file type:

```
src/
  main.ts
  app.module.ts
  config/
  common/                      # used by two or more features
    <topic>/
  <feature>/
    <feature>.module.ts        # stays at the feature root
    controllers/
    services/
    dto/
    entities/
    models/
    ...
```

Create a folder only when it has a file to hold.

## The Suffix Decides the Folder

The part before `.ts` names the folder. A spec sits next to its source file.

| File | Folder |
|---|---|
| `*.controller.ts` | `controllers/` |
| `*.service.ts` | `services/` |
| `*.dto.ts` | `dto/` |
| `*.entity.ts` | `entities/` |
| `*.model.ts` | `models/` |
| `*.mapper.ts` | `mappers/` |
| `*.converter.ts` | `converters/` |
| `*.helper.ts` | `helpers/` |
| `*.constant.ts` | `constants/` |
| `*.handler.ts` | `handlers/` (message consumers) |
| `*.publisher.ts` | `publishers/` |
| `*.client.ts` | `clients/` (calls to another service) |
| `*.repository.ts` | `repositories/` |
| `*.interface.ts` | `interfaces/` |
| `*.config.ts` | `config/` |
| `*.module.ts` | the feature root |

A new suffix gets a folder with its plural name.

## Pick the Suffix by Content

- `*.service.ts` holds an `@Injectable` class. A file with only functions is a `*.helper.ts`, whatever it computes (no `*.evaluator.ts`, `*.utils.ts`).
- Follow *Function Purity* in `coding.md`: a helper that needs a service becomes a service.

## Feature Boundaries

*Feature Module Isolation* and *Package Boundary Imports* in `architecture.md` apply. For backends that means:

- Code that two features need moves to `common/<topic>/`.
- Code that two apps need moves to a shared backend library, grouped by topic in the same way.
- When shared code is `@Injectable`, give it its own module and import that module. Do not list the same provider in several modules.
- One controller per feature. Two features may share a URL prefix: `@Controller('orders/changes')` can live outside the `orders` feature.

## Keep It Light

- Default to controller -> service -> repository.
- Add `domain/` (interfaces) and `infrastructure/` (clients, repositories) only when a feature reads or writes data owned by another service. The suffix rule also applies inside these folders.
- Do not add use case, command or aggregate layers.

## Moving Files

Commit moves and renames separately from behaviour changes, with only the import paths edited, so git keeps the history.
