---
description: Legacy Angular (16 and below) component/directive/pipe rules - basics, directive reuse, forms, routing. Opt-in via @import.
---

# Angular (Legacy) - Components, Directives, Pipes

> **Targets Angular 16 and below.** Opt-in via `@import` from the project-level `.claude/CLAUDE.md`; does not auto-load.

For class-level rules (DI, lifecycle, class member ordering), see `angular-class-legacy.md`.
For template rules, see `template-legacy.md`.

## Component Basics

- **On Angular 14+**: prefer `standalone: true` for new components. Existing NgModule-based feature modules can remain; new work should be standalone where the project's entry points support it.
- **On Angular < 14**: standalone is not available. Declare every component, directive, and pipe in an `@NgModule`.
- Always `changeDetection: ChangeDetectionStrategy.OnPush`.
- Prefer the `host` object in `@Component` / `@Directive` decorator for bindings and listeners over `@HostBinding()` / `@HostListener()` decorators. The `host` object keeps host metadata in one place.
- Use `@Input()` and `@Output()` decorators. The `input()` / `output()` / `model()` signal-based APIs are not available.
  ```typescript
  @Input() public isDisabled = false;
  @Output() public readonly save = new EventEmitter<void>();
  ```
- Mark query decorators as `readonly`:
  ```typescript
  @ViewChild(ChildComponent) private readonly child!: ChildComponent;
  ```
- **Coerced inputs use setter-based coercion.** Never use the `@Input({ transform })` option. A setter gives explicit control, typed storage, and a single place to see the coercion logic. The `booleanAttribute` / `numberAttribute` helpers from `@angular/core` are only available on Angular 16.1+ - on earlier versions, use a project-level coercion utility (e.g. `coerceBoolean`, `coerceNumber`) or inline the conversion.
  ```typescript
  #isDisabled = false;

  @Input()
  public set isDisabled(value: StrOrBool) {
    this.#isDisabled = booleanAttribute(value);
  }
  public get isDisabled(): boolean {
    return this.#isDisabled;
  }

  #maxLength = 10;

  @Input()
  public set maxLength(value: StrOrNum) {
    this.#maxLength = numberAttribute(value);
  }
  public get maxLength(): number {
    return this.#maxLength;
  }
  ```

## Directive Reuse

- For sharing behaviour across components, choose by whether the shared concern is coupled to the host's value/state:
  - **Value-agnostic concern → compose** via **template-level directive composition** (applying `Can*` / `With*` directives directly on the host element in the template). The behavior adds an orthogonal capability - drag, resize, focus trap, a search/filter interaction over a provided list - that neither reads nor owns the host's value.
  - **Value-coupled concern → inherit** via **base class inheritance**. The shared concern *is* the host's value and its semantics (a dropdown owning its selected value, option set, open state, and `ControlValueAccessor` wiring); every variant shares that one value model, so a base class that owns it is the honest shape.
  - Composition stays the default; inheritance is the deliberate exception for value-coupled state - a principled split, not a contradiction of "prefer composition." Declarative `hostDirectives` composition is not used in this rule set; compose at the template level instead.
- When writing a directive for reuse, apply the naming convention:
  - **`Can*`** prefix for **behavioral capabilities** (drag, resize, focus trap, scroll lock, etc.).
  - **`With*`** prefix for **passive traits** (styling, ARIA attributes, layout, or static concerns).

## Forms

- Always use **Reactive Forms** - never template-driven forms (`ngModel` in forms).
- Validators live in `*.validator.ts` files - one exported validator per file.

## Routing

- Always use **lazy loading** for feature routes.
- Prefer **functional guards** (`CanActivateFn`, `CanDeactivateFn`) when available (Angular 14.2+). Class-based guards are acceptable on Angular < 14.2 where functional guards do not yet exist.
- Do not use **resolvers** - components fetch their own data via services on init.
- Route file naming: `*.routes.ts` for config-based routing; `*-routing.module.ts` for NgModule-based feature modules.
