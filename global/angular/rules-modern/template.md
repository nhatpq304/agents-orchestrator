---
description: Modern Angular (17+) template rules - member access, control flow, bindings, attribute ordering. Opt-in via @import.
---

# Angular - Templates

> **Targets Angular 17+.** Native control flow (`@if`, `@for`, `@switch`) and signal-based APIs assumed. Opt-in via `@import` from the project-level `.claude/CLAUDE.md`; does not auto-load.

For component class structure and host directives, see `angular-component.md`.

## Template Members

**Critical: Never call methods in template bindings for values.**

Binding expressions run on every change detection cycle - often 100+ times per second during interaction. A method in a binding recomputes every time, creates fresh references on each call (breaking `OnPush` equality checks downstream), and hides enormous cumulative work behind cheap-looking syntax. Use `computed()`, signals, or `toSignal()` to derive the value once and bind the signal.

```html
<!-- wrong -->
<button [disabled]="isFormValid()">Save</button>

<!-- right -->
<button [disabled]="isDisabled$()">Save</button>
```

Exception - method calls are fine in **event bindings**: `(click)="submit()"`, `(keydown)="handleKey($event)"`. They run once per event, not per cycle.

Other member rules:
- Use `protected` for members accessed only from the template - not `public`.
- Only invoke component's own methods from the template. No external function calls.
- Never use `$any()` in template bindings. It bypasses Angular's strict template type checker - same anti-pattern as `any` in TypeScript. If a binding needs type narrowing, narrow it in the component class (via a typed `computed()` or signal) and bind the narrowed value.
- Keep templates simple. Delegate complex logic to `computed()` or TypeScript methods.

## Template Syntax

- No `ngClass` - use `[class.name]="expr"` or `[class]="obj"`.
- No `ngStyle` - use `[style.prop]="expr"` or `[style]="obj"`.
- Use native control flow: `@if`, `@for` (with `track`), `@switch`. Never `*ngIf`, `*ngFor`, `*ngSwitch`.
- Use the `async` pipe for observables in templates.
- Use `NgOptimizedImage` for all static images.
- Pass static strings without brackets. Pass static numbers and booleans without brackets only when the input has a `numberAttribute` / `booleanAttribute` transform; without one, keep the brackets, because the input would receive a string. Use brackets for all dynamic expressions:
  ```html
  <!-- static primitives - no brackets (maxItems and isCollapsed have transforms) -->
  <app-card title="Guest Info" maxItems="5" isCollapsed="true">

  <!-- dynamic values - brackets required -->
  <app-card [title]="guestName$()" [maxItems]="itemCount$()" [isCollapsed]="isCollapsed$()">
  ```
- Always prefer **pipes** over component methods for display transformations (formatting dates, currencies, truncating text, etc.). Create a custom pipe when no built-in pipe fits.
- Always prefer **semantic HTML** - use `<nav>`, `<main>`, `<section>`, `<article>`, `<header>`, `<footer>`, `<aside>`, `<dialog>`, `<button>`, `<fieldset>`, `<legend>` over generic `<div>` / `<span>`. Use `<button>` for actions - never `<div (click)>` or `<span (click)>`.
- **Accessibility** - always include `aria-label` or `aria-labelledby` on interactive elements without visible text. Use `role` only when no semantic HTML element fits. Ensure all form controls have an associated `<label>`. Ensure focusable elements have visible focus indicators.

## Template Attribute Ordering

Order attributes on every element as follows - identity -> static traits -> dynamic state -> interaction:

1. **Template reference variable** - `#ref`
2. **Static HTML attributes** (no binding) - `type`, `role`, `aria-*`, `data-*`, `i18n`, `i18n-*`
3. **Property bindings** - grouped in this sub-order:
   - `[attr.*]` attribute bindings
   - `[class.*]` class bindings
   - `[style.*]` style bindings
   - `[property]` all other input/property bindings
4. **Two-way bindings** - `[(model)]`
5. **Event bindings** - `(event)`
