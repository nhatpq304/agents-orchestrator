---
description: TypeScript class shape - access modifiers, private fields, property declaration hygiene
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript - Classes

## Access Modifiers

- **Always** declare access modifiers explicitly on every member and method.

## Private Members

- `readonly #fixedValue` for readonly private.
- `#mutableValue` for mutable private.
- `#doSomething()` for private methods.

## Property Declaration Hygiene

**Keep property declarations simple.** If a property's initializer contains composition, transformation, or multi-step logic (RxJS `.pipe()` chains, complex `computed()` bodies, derived state from multiple sources), extract that into a private `#derive*` method and let the property hold the invocation. The property list should read as "what state this class owns," not as "how each piece is built."

```typescript
// bad - composition inline
readonly #visibleUsers$ = this.#users$.pipe(
  filter(users => users.length > 0),
  map(users => users.filter(u => u.isActive)),
  distinctUntilChanged()
);

// good - one-liner backed by a private method
readonly #visibleUsers$ = this.#deriveVisibleUsers();

#deriveVisibleUsers(): Observable<User[]> {
  return this.#users$.pipe(
    filter(users => users.length > 0),
    map(users => users.filter(u => u.isActive)),
    distinctUntilChanged()
  );
}
```

Gives composition a name, makes it testable, and keeps the property list scannable.
