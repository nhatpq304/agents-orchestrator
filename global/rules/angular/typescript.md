---
description: TypeScript specifics for Angular - query signals, type exports, form types, change detection, JSDoc
paths:
  - "**/*.component.ts"
  - "**/*.directive.ts"
  - "**/*.pipe.ts"
  - "**/*frontend*/**/src/app/**/*.ts"
---

# Angular - TypeScript

Frontend only. General rules are in the global `typescript-*.md` files.

- **Query signals** (`viewChild`, `viewChildren`, `contentChild`, `contentChildren`) are `private readonly`, never `#`: the compiler rejects ES private fields with `NG1053`.
- **Type-only imports** may use `import type` or plain `import`. Follow the file you are editing.
- **Type-only re-exports** in a barrel use `export type { ... }`, which `isolatedModules` requires.
- **Forms** never use `any` in their types.
- **Change detection:** below Angular 22, declare `ChangeDetectionStrategy.OnPush` on new components and keep it on existing ones. From 22 it is the default.
- **Document:** inject `DOCUMENT` instead of using the global.
- **JSDoc** only on public members of services and stores, never on components.
