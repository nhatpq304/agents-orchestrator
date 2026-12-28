---
description: CSS/SCSS styling - nesting, modules, responsiveness, design tokens, accessibility
paths:
  - "**/*.scss"
  - "**/*.sass"
  - "**/*.css"
---

# Styles

## Nesting and Modules

- Maximum **3 levels** of nesting. If deeper nesting is needed, break the component down instead.
- Use `@use` / `@forward` - never `@import` (deprecated).

## Responsiveness

- Prefer `@container` queries for component-level responsiveness - components should adapt to their container, not the viewport.
- Use `@media` queries only for page-level layout concerns (e.g., in route-level components).

## Design Tokens

- Use CSS custom properties (`--token-name`) for design tokens (colors, spacing, typography, radii, shadows). SCSS variables (`$foo`) compile away at build time and prevent runtime theming - keep them for build-time math only.
- Avoid magic numbers. Extract values into named CSS custom properties or SCSS variables.

## Naming

- No BEM naming convention. Use meaningful names with kebab-case: `guest-info-card`.

## Accessibility

- Aim to pass as many AXE checks as possible.
- Follow WCAG AA guidelines where feasible: focus management, color contrast, ARIA attributes.
