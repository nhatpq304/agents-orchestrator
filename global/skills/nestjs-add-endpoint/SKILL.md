---
name: nestjs-add-endpoint
description: Use when adding or extending an HTTP endpoint or RPC action in a NestJS backend - "add an endpoint for X", "expose this field in the API", "add a filter to the list endpoint". Works for single-app, layered and gateway/service backends.
---

# Add a NestJS endpoint

Rules live in `~/.claude/rules/nestjs/`. The project's own rules win over them. This skill is the order of work.

## 1. Settle the contract

Write down the method, path, input fields with their limits, response shape, error cases and required permission. Take what you can from the brief and from neighbouring endpoints. If something that changes the contract is still open, stop and ask.

## 2. Find the shape and a model to follow

Read `structure.md` and identify the backend's shape. Pick the closest existing endpoint in the same app and trace it from controller to database. Follow that one.

## 3. Build from the inside out

| Step | Single app | Layered | Gateway and service |
|---|---|---|---|
| 1 | migration and entity, if the schema changes | same | same, in the service app |
| 2 | repository query | repository interface and implementation | shared payload type |
| 3 | service method | behavior, then use case | service handler for the action |
| 4 | DTO and controller route | request class and controller route | gateway service method |
| 5 | module registration | module registration | DTO and controller route in the gateway |

When extending an endpoint, follow each new field through every type on the path. A field that one mapping misses is dropped without an error.

## 4. Test

Cover the business rule, each error case, and rejected input. See `~/.claude/rules/nestjs/testing.md`.

## 5. Check callers

Search the project for the path and the shared types. List any frontend, client library or consumer that needs a matching change. Do not edit frontends.

## 6. Finish

Run the checks in the project's instructions, then `nestjs-review` on the changed files. Report the final contract, any migration, and the callers from step 5.
