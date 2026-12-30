---
description: TypeScript type system - type safety, derivation, typed constants instead of enum
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript - Types

## Type Safety

- Strict type checking always.
- **Always declare explicit return types** - do not rely on inference.
- No `any`. Use `unknown` for uncertain types; `Record<string, unknown>` for unknown objects.
- No empty `{}` - use `Record<string, never>` instead.
- **Prefer `type` over `interface`** for object shapes and unions. Use `interface` only when declaration merging is genuinely required (e.g. augmenting a library's ambient types).
  - **Exception:** the project's ESLint config wins. Check `consistent-type-definitions` before you apply this rule or report it in a review: its default requires `interface`.
- **Derive types from existing ones.** Before declaring a new type, check whether it can be expressed using built-in utility types: `Omit`, `Pick`, `Partial`, `Required`, `Readonly`, `Record`, `Exclude`, `Extract`, `NonNullable`, `ReturnType`, `Parameters`, `Awaited`. A derived type stays in sync when the source changes; a duplicated one doesn't.
- **Derive types from values** via `typeof` when a constant is the source of truth:
  `type Status = (typeof StatusConst)[keyof typeof StatusConst]`
- **No runtime `typeof` checks** (`typeof value === 'string'`). Type the value and let TypeScript check it; default a missing value with `??`. Type-level `typeof`, as above, is fine. **Exception:** narrowing an `unknown` value where it enters the app from outside.

## External-Boundary Types

Types that describe data crossing into the application from an external system - HTTP responses, request payloads, third-party SDK payloads, browser-storage records, query-string shapes - must mark **every field `readonly`**. The wire shape is what arrived; mutation belongs to a domain type, not the boundary type.

```typescript
// good - every field readonly, including nested inline shapes
type UserResponseDAO = {
  readonly id: string;
  readonly profile: {
    readonly displayName: string;
    readonly preferences: readonly string[];
  };
};

// bad - fields are mutable, inviting accidental writes to the wire shape
type UserResponseDAO = {
  id: string;
  profile: { displayName: string; preferences: string[] };
};
```

Domain types built from these (VOs, view-models, form-shape types) may freely be mutable - they are owned by the layer that holds them.

## Typed Constants (instead of `enum`)

No `enum` keyword, no `const enum` keyword. Use `as const` objects - they work under `isolatedModules`, give you both a runtime lookup and a derived type, and stay compatible with single-file transpilers.

The `satisfies` constraint must match the actual value type - `Record<string, string>` or `Record<string, number>`. Use string values when the value itself is meaningful at runtime (APIs, serialization, display); use number values when only the key name matters and the raw value is never exposed.

```typescript
export const ProjectStatus = {
  Created: 'Created',
  Deleted: 'Deleted'
} as const satisfies Record<string, string>;

export const StepState = {
  Pending: 0,
  Active:  1,
} as const satisfies Record<string, number>;

export type ProjectStatusModel = (typeof ProjectStatus)[keyof typeof ProjectStatus];
```
