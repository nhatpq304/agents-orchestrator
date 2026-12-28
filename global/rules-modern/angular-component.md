---
description: Modern Angular (17+) component/directive/pipe rules - basics, host directives, forms, routing. Opt-in via @import.
---

# Angular - Components, Directives, Pipes

> **Targets Angular 17+.** Opt-in via `@import` from the project-level `.claude/CLAUDE.md`; does not auto-load.

For class-level rules (DI, lifecycle, class member ordering), see `angular-class.md`.
For template rules, see `template.md`.

## Component Basics

- Keep the type suffix in file and class names (`user-card.component.ts`, `UserCardComponent`), and likewise for directives, pipes and services, even where the Angular CLI leaves it out. Rules and reviews find files by it.
- Always standalone. On Angular 19+ omit `standalone: true`, because it is the default. On 17-18 set it explicitly, because the default there is `false`.
- Always `changeDetection: ChangeDetectionStrategy.OnPush`.
- Use `host` object in `@Component`/`@Directive` decorator for all host bindings and listeners. **Never use `@HostBinding` or `@HostListener` decorators.**
- Use `input()`, `output()`, `model()` functions - **not** `@Input()` / `@Output()` decorators.
- `input()`, `output()`, and `model()` are the component's public binding API - always `public readonly`.
  `model()` is a two-way binding primitive (input + built-in `*Change` output); treat it as an input for ordering purposes.
- Mark query results (`contentChildren`, `contentChild`, `viewChildren`, `viewChild`) as `readonly`.
- When an `input()` accepts a coerced type (string attribute to boolean/number at runtime), always use the two-type-parameter form with the corresponding Angular transform. Never omit the explicit type parameters:
  ```typescript
  public readonly isDisabled = input<boolean, StrOrBool>(false, { transform: booleanAttribute });
  public readonly maxLength = input<number, StrOrNum>(10, { transform: numberAttribute });
  ```

## Host Directives

- **Default to `hostDirectives` composition for reusing behavior; reach for class inheritance only when the shared concern is coupled to the host's value/state.** The deciding axis is whether the reused concern depends on the host's value:
  - **Value-agnostic concern → compose.** The behavior adds an orthogonal capability that neither reads nor owns the host's value (drag, resize, focus trap, scroll lock, a search/filter interaction over a provided list). Expose it as a `Can*` / `With*` directive and list it in `hostDirectives` - one host can compose several independent capabilities this way.
  - **Value-coupled concern → inherit.** The shared concern *is* the host's value and its semantics (a dropdown that owns its selected value, option set, open state, and `ControlValueAccessor` wiring). Every variant shares that one value model, so a base class that defines and owns it is the honest shape - composing it out would scatter one cohesive piece of state across collaborators.
  - This is a principled split, not a contradiction of "prefer composition": composition stays the default, and inheritance is the deliberate exception reserved for value-coupled state.
- Use the **`Can*`** prefix for **behavioral capabilities** - directives that add interactive functionality (drag, resize, focus trap, scroll lock, etc.):
  ```typescript
  // can-drag.directive.ts
  @Directive({ selector: '[canDrag]' })
  export class CanDragDirective { ... }
  ```
- Use the **`With*`** prefix for **passive traits** - directives that add styling, ARIA attributes, layout, or static concerns:
  ```typescript
  // with-aria-describe.directive.ts
  @Directive({ selector: '[withAriaDescribe]' })
  export class WithAriaDescribeDirective { ... }
  ```
- Usage:
  ```typescript
  @Component({
    hostDirectives: [CanDragDirective, CanResizeDirective, WithAriaDescribeDirective]
  })
  ```

## Forms

- Use **Reactive Forms** - never template-driven forms (`ngModel` in forms). On Angular 22+, new forms may use Signal Forms; below 22 they are experimental, so do not.
- Build forms with `NonNullableFormBuilder` (`inject(NonNullableFormBuilder)`) - never `FormBuilder` with `{ nonNullable: true }` repeated on every control. Use a nullable control (`FormControl<T | null>`) only when that specific control genuinely needs to be nullable (e.g. a typeahead with no initial selection).
- Validators live in `*.validator.ts` files - one exported validator per file.

## Routing

- Always use **lazy loading** for feature routes.
- Use **functional guards** (`CanActivateFn`, `CanDeactivateFn`) - never class-based guards.
- Do not use **resolvers** - components fetch their own data via services on init.
- Route file naming: `*.routes.ts`.
