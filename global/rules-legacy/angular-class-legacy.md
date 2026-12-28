---
description: Legacy Angular (16 and below) class rules - lifecycle, DI, HTTP, RxJS state, class member ordering. Opt-in via @import.
---

# Angular (Legacy) - Class Rules

> **Targets Angular 16 and below.** Opt-in via `@import` from the project-level `.claude/CLAUDE.md`; does not auto-load.

Rules for any Angular-shaped class in legacy projects: components, directives, pipes, services, stores.

## Lifecycle Hooks

- Implement lifecycle hook interfaces (`implements OnInit`, `implements OnDestroy`, ...).
- Keep lifecycle hook bodies thin - delegate to well-named methods.

## Dependency Injection

- **On Angular 14+**: use `inject()` for property injection; `readonly` and truly `#` or `protected`.
  ```typescript
  readonly #myService = inject(MyService);
  ```
- **On Angular < 14**: use constructor injection with `readonly` parameters.
  ```typescript
  public constructor(
    private readonly myService: MyService
  ) {}
  ```
- Control dependency scope - provide as close as possible (component-level preferred over root where appropriate).
- Singleton services: `providedIn: 'root'`.
- **Never access `window` or `document` directly.** Use `DOCUMENT` from `@angular/common` for `document`. For `window`, each project must declare its own `InjectionToken` (Angular provides no built-in).
- Avoid prop drilling - provide via DI at the appropriate component level instead of passing inputs through intermediate components.

## HTTP / Data Layer

- API methods return an `Observable` - never a `Promise`.
- Use `Observable<void>` when the response is not meaningful, never `Observable<unknown>`.
- **Normalise HTTP errors in an `HttpInterceptor`, never at the API class level.** The interceptor converts every `HttpErrorResponse` into a known project-shaped error before it reaches any API method's caller. Never let a raw `HttpErrorResponse` propagate past the data layer.
- API methods therefore do not need per-call `catchError` for error-shape normalization - only for genuinely method-specific recovery logic (rare).

## State Management

- Expose store state as **read-only Observables** (via `asObservable()`). Signals are not used in this rule set.
- Mutations happen only through explicit public methods that clearly describe the intent.
- **On Angular 14+**: `FormGroup` / `FormControl` must be strictly typed - never `any` in form types. Each project should provide a utility (e.g. `FormShapeOf<T>`) that derives form shapes from model types consistently.
- **On Angular < 14**: typed Reactive Forms aren't supported; use the untyped `FormGroup` / `FormControl` API. Structure forms consistently but accept Angular's untyped boundary.

## Async - Observable over Promise

- Default to `Observable` for any async value produced inside the app (services, guards, components). Consume via the `async` pipe in templates and the pattern in *Subscription Management* in classes.
- `Promise` is allowed only at non-Angular boundaries where the source is already Promise-based: dynamic `import()`, `navigator.clipboard`, `FileReader`, third-party SDKs, `APP_INITIALIZER` bootstrapping.
- Do not wrap an Observable in `firstValueFrom()` / `.toPromise()` just to `await` it in app code - compose with operators instead.
- Never expose a `Promise` from a public method of a service or API class.

## Subscription Management

**On Angular 16**: use `takeUntilDestroyed(this.#destroyRef)` in new code, with `readonly #destroyRef = inject(DestroyRef)`.

**On Angular < 16**: use the `takeUntil(destroy$)` pattern with a private `Subject<void>`, completed in `ngOnDestroy`.

```typescript
readonly #destroy$ = new Subject<void>();

// usage:
this.stream$.pipe(takeUntil(this.#destroy$)).subscribe({ ... });

// teardown:
public ngOnDestroy(): void {
  this.#destroy$.next();
  this.#destroy$.complete();
}
```

- Never manage subscriptions manually with `Subscription` variables and ad-hoc `unsubscribe()` calls.
- Never nest `.subscribe()` inside another `.subscribe()`. Use higher-order operators (`switchMap`, `mergeMap`, `concatMap`, `exhaustMap`).

## Class Member Ordering

**Properties (top to bottom):**
1. `readonly #` - injected dependencies first
2. `readonly #` / `#` - reactive private (`BehaviorSubject`, `Subject`, `Observable`), sources before derived
3. `#` - non-reactive private
4. `private readonly` - query decorators (`@ViewChild()`, `@ViewChildren()`, `@ContentChild()`, `@ContentChildren()`), then non-reactive
5. `private` - reactive, then non-reactive
6. `protected readonly` - reactive, then non-reactive
7. `protected` - reactive, then non-reactive
8. `public readonly` - reactive, then non-reactive
9. `public` - reactive, then non-reactive
10. setters
11. getters
12. `@Input()` properties
13. `@Output()` EventEmitters

**Methods (top to bottom):**
1. `constructor` (primary DI point on Angular < 14; otherwise rarely used)
2. Lifecycle hooks (ngOnChanges -> ngOnInit -> ngDoCheck -> ngAfterContentInit -> ngAfterContentChecked -> ngAfterViewInit -> ngAfterViewChecked -> ngOnDestroy)
3. `public` methods
4. `protected` methods - kept as a group; ordered within the group by first call site
5. `private` / `#` methods - kept as a group; ordered within the group by first call site. Composition helpers (`#derive*`, `#setup*`, `#build*`, `#track*`) are **not** separate groups - they are ordinary private methods and live here. Within the group, "first call site" counts property initializers (which run before the constructor body), so a method backing a field initializer comes before one first called in `ngOnInit`.
