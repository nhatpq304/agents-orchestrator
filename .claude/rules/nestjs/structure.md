---
description: NestJS backend shapes - how to recognise each one and where new code goes
paths:
  - "**/*.controller.ts"
  - "**/*.module.ts"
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
---

# NestJS - Structure

Backend only. For new backends, the folder layout, file suffixes and feature boundaries are in the global `backend-structure.md`. This file covers recognising the shape of an existing one.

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

## Naming

- Pure functions go in `*.helper.ts`, never a new `*.utils.ts`.
