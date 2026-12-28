---
description: NestJS HTTP API - DTO validation, guards, errors, Swagger, contract changes
paths:
  - "**/*.controller.ts"
  - "**/*.dto.ts"
  - "**/*.guard.ts"
  - "**/*.filter.ts"
  - "**/*.interceptor.ts"
---

# NestJS - HTTP API

Backend only.

## Input

- Every body, query and param has a class with `class-validator` decorators. A plain `type` is erased at runtime and is not validated.
- Import a DTO class with a normal `import`, never `import type`: the class is erased at runtime and validation is skipped.
- `@Body() items: ItemDto[]` does not validate the items. Use `new ParseArrayPipe({ items: ItemDto })` or a class that wraps the array.
- Check how the app sets up `ValidationPipe` (global in `main.ts` or per route) before relying on it. With `whitelist`, a field without a decorator is dropped silently; with `forbidNonWhitelisted`, it is rejected.
- Nested objects need `@ValidateNested()` and `@Type(() => Child)`.
- Query values arrive as strings. Convert them explicitly, and take care with booleans: implicit conversion turns `'false'` into `true`.
- Bound every list input: page size, array length and string length.

## Access

- Every new route has the same guards as its neighbours. A route left open on purpose is stated in your report.
- Take the user from the request, never from the body or query.
- Check that the user may access that record (tenant, organisation, owner), not only that they are signed in.

## Output and Errors

- Return a response type, never a TypeORM entity with internal fields.
- Throw domain errors from the business layer and map them to HTTP in one place: the app's existing filter, interceptor or controller pattern.
- Never return a stack trace, SQL or a raw driver error.

## Contract

- Document routes with Swagger decorators where the app already does.
- Adding an optional field is safe. Renaming, removing or tightening one is a breaking change: find the callers first and report them.
