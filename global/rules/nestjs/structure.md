---
description: NestJS backend structure - recognising an existing shape, folder layout and suffixes for new backends, feature boundaries
paths:
  - "**/*.controller.ts"
  - "**/*.use-case.ts"
  - "**/*.behavior.ts"
  - "**/*.handler.ts"
  - "**/*.repository.ts"
  - "**/backend/**/*.service.ts"
  - "**/backend-services/**/*.service.ts"
  - "**/data-api/**/*.service.ts"
  - "**/gateway/**/*.service.ts"
  - "**/service/src/**/*.service.ts"
  - "**/engine/src/**/*.service.ts"
  - "**/*-engine/src/**/*.service.ts"
  - "**/*-service/src/**/*.service.ts"
  - "**/*-backend/src/**/*.service.ts"
  - "**/*backend-common/src/**/*.service.ts"
  - "**/*.dto.ts"
  - "**/*.entity.ts"
  - "**/backend/**/*.ts"
  - "**/data-api/**/*.ts"
  - "**/gateway/**/*.ts"
  - "**/app/service/src/**/*.ts"
  - "**/*-engine/src/**/*.ts"
  - "**/*backend-common/src/**/*.ts"
---

# NestJS - Structure

Backend only.

## Find the Shape First

Open the feature nearest to your change and follow its shape. Never mix shapes in one backend.

| Shape | Signs | Path of a request |
|---|---|---|
| **Single app** | `*.controller.ts` and `*.service.ts` together in a feature folder | controller -> service -> repository |
| **Layered** | `application/`, `domain/`, `infrastructure/` folders | controller -> use case -> behavior -> repository |
| **Gateway and service** | two apps, `gateway` and `service`, joined by a message broker | gateway controller -> RPC -> handler -> repository |

## Responsibilities

- **Controller:** HTTP only. Validation, guards, status codes, calling one service or use case.
- **Service or behavior:** business rules. Knows nothing about HTTP requests or responses.
- **Use case** (layered): one operation with one public `execute` method. Orchestrates behaviors and publishes events.
- **Repository:** queries only, no business rules. In the layered shape, `domain` owns the interface and it is injected by token.
- **Gateway:** owns no data. It validates, authorises, sends the message and unwraps the reply.

## Dependency Injection

- Constructor injection with `private readonly`.
- Put shared `@Injectable` code in its own module and import that module. Do not list one provider in several modules.
- Do not use `forwardRef` to hide a circular dependency. Move the shared part out.
- Read settings through `ConfigService` or a typed config, never `process.env` inside a feature.

# New Backends

For new backends, and existing ones that already use this layout. In a backend with another layout, follow the surrounding code and do not restructure it unless asked.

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

## Naming

- Pure functions go in `*.helper.ts`, never a new `*.utils.ts`, in existing backends too.

## Feature Boundaries

*Feature Module Isolation* and *Package Boundary Imports* in `architecture.md` apply. For backends that means:

- Code that two features need moves to `common/<topic>/`.
- Code that two apps need moves to a shared backend library, grouped by topic in the same way.
- One controller per feature. Two features may share a URL prefix: `@Controller('orders/changes')` can live outside the `orders` feature.

## Keep It Light

- Default to controller -> service -> repository.
- Add `domain/` (interfaces) and `infrastructure/` (clients, repositories) only when a feature reads or writes data owned by another service. The suffix rule also applies inside these folders.
- Do not add use case, command or aggregate layers.

## Moving Files

Commit moves and renames separately from behaviour changes, with only the import paths edited, so git keeps the history.
