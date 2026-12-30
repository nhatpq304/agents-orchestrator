---
description: NestJS HTTP API - DTO validation, guards, errors, Swagger, contract changes
paths:
  - "**/*.controller.ts"
  - "**/*.dto.ts"
  - "**/backend/**/*.guard.ts"
  - "**/backend-services/**/*.guard.ts"
  - "**/data-api/**/*.guard.ts"
  - "**/gateway/**/*.guard.ts"
  - "**/service/src/**/*.guard.ts"
  - "**/*-service/**/*.guard.ts"
  - "**/*-backend/**/*.guard.ts"
  - "**/*backend-common/**/*.guard.ts"
  - "**/backend/**/*.filter.ts"
  - "**/backend-services/**/*.filter.ts"
  - "**/data-api/**/*.filter.ts"
  - "**/gateway/**/*.filter.ts"
  - "**/service/src/**/*.filter.ts"
  - "**/*-service/**/*.filter.ts"
  - "**/*-backend/**/*.filter.ts"
  - "**/*backend-common/**/*.filter.ts"
  - "**/backend/**/*.interceptor.ts"
  - "**/backend-services/**/*.interceptor.ts"
  - "**/data-api/**/*.interceptor.ts"
  - "**/gateway/**/*.interceptor.ts"
  - "**/service/src/**/*.interceptor.ts"
  - "**/*-service/**/*.interceptor.ts"
  - "**/*-backend/**/*.interceptor.ts"
  - "**/*backend-common/**/*.interceptor.ts"
---

# NestJS - HTTP API

Backend only.

## Input

- Every body, query and param has a class with `class-validator` decorators. A plain `type` is erased at runtime and is not validated.
- A subclass that redeclares a property with its own validator must repeat every validator that property needs: `class-validator` drops the parent's ordinary ones, and invalid input is accepted without an error. Properties it does not redeclare keep theirs. Cover each rule with an invalid value in a spec.

  ```ts
  class OrderKeyParams {
    @IsString()
    @IsNotEmpty()
    key: string;
  }

  // Wrong: only @IsIn runs
  class ExportKeyParams extends OrderKeyParams {
    @IsIn(EXPORT_KEYS)
    key: string;
  }

  // Right: a standalone class with every validator
  class ExportKeyParams {
    @IsString()
    @IsNotEmpty()
    @IsIn(EXPORT_KEYS)
    key: string;
  }
  ```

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
