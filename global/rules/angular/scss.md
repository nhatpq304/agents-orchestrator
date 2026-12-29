---
description: Angular component styles - view encapsulation, CSS variables, styling child components
paths:
  - "**/*.component.scss"
  - "**/*.component.ts"
---

# Angular - SCSS

General styling rules are in the global `styles.md`.

## Encapsulation

- Never use `ViewEncapsulation.None`. It turns the component's styles into global styles. Keep the default `Emulated`.
- Never use `::ng-deep`. Angular keeps it only for backwards compatibility.
- Do not replace either one with a longer selector, `!important` or Shadow DOM. Use the options below.
- Existing uses stay unless the task is to remove them. Do not add to them.

## Styling a child component

Use the first option that fits:

1. **The child's own API:** an input, a variant or a slot (`ng-content`).
2. **A CSS variable:** variables inherit through encapsulation, so the parent sets a value and the child reads it.
3. **A library's theming API:** for Angular Material, `mat.theme-overrides` or the component's mixin, such as `mat.card-overrides`. Do not target its internal classes or set its component variables by hand.
4. **A global stylesheet,** for elements that no component template owns. See below.

```scss
// user-card.component.scss: reads the variable, with a design token as the default
:host {
  display: block;
  background: var(--user-card-background, var(--surface-color));
}

// user-list.component.scss: sets it
app-user-card {
  --user-card-background: var(--surface-highlight-color);
}
```

- Name the variable after the component and what it controls: `--user-card-background`.
- Put the default in `var(--name, default)`. Declaring the variable on the child's `:host` blocks values inherited from an ancestor.
- Expose only the variables a parent needs. Each one is part of the component's API.
- For a value known only at runtime, bind the variable: `[style.--user-card-width.px]="width()"`.

## Elements outside the template

Put these styles in a global stylesheet, under one specific class:

- **Overlays (dialogs, menus, tooltips):** they render outside the component, so they do not inherit its variables. Pass a `panelClass` and set the variables on that class.
- **`[innerHTML]` content:** it gets no encapsulation attribute, so component selectors do not match it. Wrap it in a class and style that class.
