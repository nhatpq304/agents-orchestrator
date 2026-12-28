---
description: RxJS discipline - Subject/Observable exposure, stream composition, subscription hygiene
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# RxJS

## Subjects and Observables

- Subjects are private (`readonly #foo$`), exposed via a public `readonly foo$ = this.#foo$.asObservable()`. The `#` prefix already disambiguates - no additional prefix needed.
- If a Subject must be `protected` (rare - usually only when a subclass genuinely needs to emit), rename the private field (e.g. `Source` suffix) so the public field keeps the primary identifier.
- Subscribe with a full `Observer` object - always include at least `next` and `error`.
- Use `noop` from `rxjs` for intentionally empty callbacks.

## Stream Composition

- **Never nest `.subscribe()` inside another `.subscribe()`.** Use higher-order operators (`switchMap`, `mergeMap`, `concatMap`, `exhaustMap`).
- Prefer declarative, composed streams over imperative subscriptions.
