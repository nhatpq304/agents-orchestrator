---
description: Modern Angular (17+) class rules - lifecycle, DI, state management, class member ordering. Opt-in via @import.
---

# Angular - Class Rules

> **Targets Angular 17+.** Opt-in via `@import` from the project-level `.claude/CLAUDE.md`; does not auto-load.

Rules for any Angular-shaped class: components, directives, pipes, services, stores.

## Lifecycle Hooks

- Implement lifecycle hook interfaces (`implements OnInit`, `implements OnDestroy`, ...).
- Keep lifecycle hook bodies thin - delegate to well-named methods.

## Dependency Injection

- Property injection only. Must be `readonly` and truly `#` or `protected`.
  ```typescript
  readonly #myService = inject(MyService);
  ```
- Control dependency scope - provide as close as possible (component-level preferred over root where appropriate).
- Singleton services: `providedIn: 'root'`. On Angular 22+, use the `@Service` decorator for new ones.
- **Never access `window` or `document` directly.** Use `DOCUMENT` from `@angular/core` for `document` (from `@angular/common` in versions where core does not export it). For `window`, each project must declare its own `InjectionToken` (Angular provides no built-in).
- Avoid prop drilling - when an input would pass through 2+ intermediate components that don't use it themselves, provide the value via DI (service or InjectionToken at the appropriate component level) instead of drilling inputs down the tree.

## HTTP / Data Layer

- API methods return an `Observable` - never a `Promise`.
- Use `Observable<void>` when the response is not meaningful, never `Observable<unknown>`.
- **Normalise HTTP errors in an `HttpInterceptor`, never at the API class level.** The interceptor converts every `HttpErrorResponse` into a known project-shaped error before it reaches any API method's caller. Never let a raw `HttpErrorResponse` propagate past the data layer.
- API methods therefore do not need per-call `catchError` for error-shape normalization - only for genuinely method-specific recovery logic (rare).

## State Management

- Expose store state as **read-only signals** or **Observables** - never expose writable signals or Subjects directly to consumers.
- Mutations happen only through explicit public methods that clearly describe the intent.
- `FormGroup` / `FormControl` must always be strictly typed - never `any` in form types. Each project should provide a utility (e.g. `FormShapeOf<T>`) that derives form shapes from VO types consistently.

## Async - Observable over Promise

- Default to `Observable` for any async value produced inside the app (services, stores, guards, components). Bridge to a signal via `toSignal()` when a signal is more ergonomic for consumers.
- `Promise` is allowed only at non-Angular boundaries where the source is already Promise-based: dynamic `import()`, `navigator.clipboard`, `FileReader`, third-party SDKs, `APP_INITIALIZER` bootstrapping.
- Do not wrap an Observable in `firstValueFrom()` just to `await` it in app code - compose with operators or bridge to a signal instead.
- Never expose a `Promise` from a public method of a service, store, or API class.

## Class Member Ordering

**Properties (top to bottom):**
1. `readonly #` - injected dependencies first
2. `readonly #` / `#` - reactive private (`signal()`, `toSignal()`, `computed()`, `linkedSignal()`, Subjects), sources before derived
3. `#` - non-reactive private
4. `private readonly` - reactive (query signals: `contentChildren`, `contentChild`, `viewChildren`, `viewChild`), then non-reactive
5. `private` - reactive, then non-reactive
6. `protected readonly` - reactive, then non-reactive
7. `protected` - reactive, then non-reactive
8. `public readonly` - reactive, then non-reactive
9. `public` - reactive, then non-reactive
10. setters
11. getters
12. inputs
13. outputs

**Methods (top to bottom):**
1. `constructor`
2. Lifecycle hooks (ngOnChanges -> ngOnInit -> ngDoCheck -> ngAfterContentInit -> ngAfterContentChecked -> ngAfterViewInit -> ngAfterViewChecked -> ngOnDestroy)
3. `public` methods
4. `protected` methods - kept as a group; ordered within the group by first call site
5. `private` / `#` methods - kept as a group; ordered within the group by first call site. Composition helpers (`#derive*`, `#setup*`, `#build*`, `#track*`) are **not** separate groups - they are ordinary private methods and live here. Within the group, "first call site" counts property initializers (which run before the constructor body), so a method backing a field initializer comes before one first called in `ngOnInit`.
