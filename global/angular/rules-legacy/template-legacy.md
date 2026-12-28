---
description: Legacy Angular (16 and below) template rules - structural directives, member access, bindings. Opt-in via @import.
---

# Angular (Legacy) - Templates

> **Targets Angular 16 and below.** Native control flow (`@if`, `@for`, `@switch`) is not available; use structural directives. Opt-in via `@import` from the project-level `.claude/CLAUDE.md`; does not auto-load.

For component class structure, see `angular-component-legacy.md`.

## Template Members

**Critical: Never call methods in template bindings for values.**

Binding expressions run on every change detection cycle - often 100+ times per second during interaction. A method in a binding recomputes every time, creates fresh references on each call (breaking `OnPush` equality checks downstream), and hides enormous cumulative work behind cheap-looking syntax. Precompute in `ngOnChanges` / `ngOnInit`, or expose a derived `Observable` and consume via the `async` pipe.

```html
<!-- wrong -->
<button [disabled]="isFormValid()">Save</button>

<!-- right - bind to a derived Observable -->
<button [disabled]="isDisabled$ | async">Save</button>
```

Exception - method calls are fine in **event bindings**: `(click)="submit()"`, `(keydown)="handleKey($event)"`. They run once per event, not per cycle.

Other member rules:
- **On Angular 15+**: use `protected` for members accessed only from the template.
- **On Angular < 15**: template-bound members must be `public`; templates cannot access `protected` members.
- Only invoke component's own methods from the template. No external function calls.
- Keep templates simple. Delegate complex logic to TypeScript methods or derived Observables.

## Template Syntax

- No `ngClass` - use `[class.name]="expr"` or `[class]="obj"`.
- No `ngStyle` - use `[style.prop]="expr"` or `[style]="obj"`.
- Use structural directives: `*ngIf`, `*ngFor` (always with `trackBy`), `*ngSwitch`. Native `@if` / `@for` / `@switch` are Angular 17+ and not available.
- Use the `async` pipe for observables in templates.
- Pass static strings without brackets. Pass static numbers and booleans without brackets only when the input's setter coerces them (e.g. with `numberAttribute` / `booleanAttribute`); without coercion, keep the brackets, because the input would receive a string. Use brackets for all dynamic expressions:
  ```html
  <!-- static primitives - no brackets (the maxItems and isCollapsed setters coerce) -->
  <app-card title="Guest Info" maxItems="5" isCollapsed="true">

  <!-- dynamic values - brackets required -->
  <app-card [title]="guestName$ | async" [maxItems]="itemCount$ | async" [isCollapsed]="isCollapsed$ | async">
  ```
- Always prefer **pipes** over component methods for display transformations (formatting dates, currencies, truncating text, etc.). Create a custom pipe when no built-in pipe fits.
- Always prefer **semantic HTML** - use `<nav>`, `<main>`, `<section>`, `<article>`, `<header>`, `<footer>`, `<aside>`, `<dialog>`, `<button>`, `<fieldset>`, `<legend>` over generic `<div>` / `<span>`. Use `<button>` for actions - never `<div (click)>` or `<span (click)>`.
- **Accessibility** - always include `aria-label` or `aria-labelledby` on interactive elements without visible text. Use `role` only when no semantic HTML element fits. Ensure all form controls have an associated `<label>`. Ensure focusable elements have visible focus indicators.

## Template Attribute Ordering

Order attributes on every element as follows - identity -> structural -> static traits -> dynamic state -> interaction:

1. **Template reference variable** - `#ref`
2. **Structural directive** - `*ngIf`, `*ngFor`, `*ngSwitch` (wrap with `<ng-container>` if combining with other bindings)
3. **Static HTML attributes** (no binding) - `type`, `role`, `aria-*`, `data-*`, `i18n`, `i18n-*`
4. **Property bindings** - grouped in this sub-order:
   - `[attr.*]` attribute bindings
   - `[class.*]` class bindings
   - `[style.*]` style bindings
   - `[property]` all other input/property bindings
5. **Two-way bindings** - `[(ngModel)]`
6. **Event bindings** - `(event)`
