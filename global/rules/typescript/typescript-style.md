---
description: TypeScript stylistic conventions - import ordering, braces
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript - Style

## Import Ordering

Two groups maximum per file, separated by an empty line. Within the first group, `@`-prefixed imports come first, then non-`@` imports. All imports alphabetical within their sub-group.

```typescript
// Group 1: Library imports (@ first, then non-@ - alphabetical)
import { some } from '@scope/package';
import { other } from 'library';
import { Observable } from 'rxjs';

// Group 2: Relative imports (alphabetical)
import { FooModel } from './foo.model';
import { FooService } from './foo.service';
```

## Braces

- **Always** use braces for `if`, `else`, `for`, `while`, and `do` blocks - even single-statement bodies.
- **Arrow functions with a single expression body must omit braces and the `return` keyword.** Use a block body (`{ ... }`) only when the function contains more than one statement.

```typescript
// correct
const double = (x: number): number => x * 2;
items.map(item => item.id);

// incorrect
const double = (x: number): number => { return x * 2; };
items.map(item => { return item.id; });
```
