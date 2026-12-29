---
description: Angular signals and subscription management
paths:
  - "**/*.component.ts"
  - "**/*.directive.ts"
  - "**/*.store.ts"
  - "**/*frontend*/**/src/app/**/*.service.ts"
---

# Angular - Reactive

Frontend only. General RxJS rules are in the global `rxjs.md`.

## Signals (17+)

- `signal()` for mutable local state, `computed()` for derived state.
- `linkedSignal()` (19+) for mutable state that resets when its source changes.
- `effect()` only for real side effects such as logging or browser storage, never to keep signals in sync.
- `afterRenderEffect()` for DOM work that depends on signals, where the installed version has it.
- `toSignal()` to bring an Observable into the signal graph.
- Update with `set()` or `update()`; `mutate()` no longer exists.

## Subscriptions

- 16+: use `takeUntilDestroyed(this.#destroyRef)` by default, with `readonly #destroyRef = inject(DestroyRef)`.
- 15 and below: use the project's existing `takeUntil` pattern.
- Do not keep `Subscription` fields with manual `ngOnDestroy` teardown unless there is no alternative.
