---
name: angular-review-legacy
description: Review legacy Angular (16 and below) code against universal, legacy Angular, and project-local rules. Targets Angular 16 and below; do not use in Angular 17+ projects.
---

Review the file(s) at: $ARGUMENTS

If no path is given, review all files modified in the current session.

## Authority

All project rules live in the files below (read any that is
not already in context). For each reviewed file, check every applicable rule in the matching rule
files. Do NOT restate or re-derive rules here - defer to them.

If a project-local rule file below does not exist in the current project, it simply
contributes nothing - no error, no warning. Global rules still apply.

## Rule application

**Always-on universal rules (apply to every review, any file type):**

- `~/.claude/rules/coding.md`
- `~/.claude/rules/file-naming.md`
- `~/.claude/rules/architecture.md`

**Always applied based on file extension:**

Every `*.ts` file:

- `~/.claude/rules/typescript/typescript-classes.md`
- `~/.claude/rules/typescript/typescript-naming.md`
- `~/.claude/rules/typescript/typescript-style.md`
- `~/.claude/rules/typescript/typescript-types.md`
- `~/.claude/rules/typescript/rxjs.md`
- `@.claude/rules/typescript.md`
- `@.claude/rules/naming.md`

Every `*.scss` / `*.css` / `*.sass` file:

- `~/.claude/rules/styles/styles.md`
- `@.claude/rules/scss.md`

**Shared Angular rules, if the start folder has `.claude/rules/angular/`:**

For each reviewed file, apply every file there whose `paths` match it. They win over the `~/.claude/` rules, and project-local rules win over them.
A pattern below marked **Project** also applies when the shared file of the same topic has the rule (`architecture.md` there covers `patterns.md`).

**In addition, apply the following based on the reviewed file's type:**

| File type | Additional rule files |
|-----------|-----------------------|
| `*.component.ts`, `*.directive.ts`, `*.pipe.ts` | `~/.claude/rules-legacy/angular-class-legacy.md`, `~/.claude/rules-legacy/angular-component-legacy.md`, `@.claude/rules/angular.md`, `@.claude/rules/reactive.md` |
| `*.component.html` | `~/.claude/rules-legacy/template-legacy.md` |
| `*.component.scss`, `*.scss` | (none beyond the always-on style rules) |
| `*.service.ts` | `~/.claude/rules-legacy/angular-class-legacy.md`, `@.claude/rules/reactive.md` |
| `*.store.ts` | `~/.claude/rules-legacy/angular-class-legacy.md`, `@.claude/rules/reactive.md`, `@.claude/rules/store.md` |
| `*.dao.ts`, `*.dao.d.ts`, `*.model.ts`, `*.model.d.ts`, `*.converter.ts`, `*.utils.ts` | `@.claude/rules/patterns.md` |
| `*.routes.ts`, `*.guard.ts` | `~/.claude/rules-legacy/angular-component-legacy.md` (routing section) |
| `*.spec.ts`, `*.fixture.ts` | `~/.claude/rules/typescript/testing.md`, `@.claude/rules/testing.md` |
| i18n-marked content | `@.claude/rules/i18n.md` |

## Detection patterns

Eyeballing rules misses violations. For each reviewed file, run the checks below - they map 1:1 to the rules listed above. Patterns marked **Project** require a corresponding project-local rule file; skip if absent.

### D1. Nesting depth - `coding.md`
For each function/method body, count the maximum lexical nesting of `if`, `else if`, `for`, `while`, `switch`, `try`, `catch`. The body itself is depth 0; each enclosing control-flow block adds 1.
- Depth ≥ 4 → **violation**. Suggest: guard clauses, named predicates, lookup tables, extracting a smaller function.
- Depth = 3 → **smell** (note, don't fail).
Count explicitly per function; do not skim.

### D2. Helper-in-class - `coding.md`
For each non-constructor method, grep its body for `this`. Zero references → violation, unless the method is an event handler bound by the component's own template (`(event)="name(...)"`) or `host` listener (`'(event)': 'name(...)'`); those stay methods (the `coding.md` exception). Suggest: extract as a standalone function in a `*.utils.ts`.

### D3. Boolean naming - `coding.md`
- `boolean` properties / variables whose name doesn't start with `is` / `has` (or an HTML-attribute exception like `disabled`) → violation.
- Methods returning `boolean` whose name doesn't start with `is` / `has` / `check` → violation.

### D4. Verb-first method names - `coding.md`
Methods/functions whose name begins with `on` (e.g., `onClick`, `onSubmit`, `onLoaded`) → violation, template event handlers included. Rename to a verb-first form.
Also flag functions/methods whose **first camelCase word is a preposition, not a verb** - match `^(to|of|for|with|from|by|in|at)[A-Z]` (e.g. `toFieldType`, `forBranch`, `withDefaults`) → violation; the name must lead with a verb describing the *operation* (`resolveFieldType`, `parseX`, `buildX`, `mapX`), not the consumer/target. The `[A-Z]` boundary avoids false positives like `format`, `inject`, `index`, `inform`. **Exempt** converter functions in `*.converter.ts`, which are named `{sourceToTarget}`, and boolean functions using `is`/`has`/`check` (see D3).

### D5. Typed constants instead of `enum` - `typescript-types.md`
Grep: `\b(const\s+)?enum\b` in any `*.ts` file → violation.
Suggest the `as const satisfies Record<string, string>` (or `Record<string, number>`) form.

### D6. One concept per file - project CLAUDE.md / `coding.md`
- `grep -c '^export class' <file>` > 1 → violation.
- A single file mixing an `export class` with unrelated `export function` declarations (the functions don't operate on the class's state) → violation.
- A single file declaring multiple unrelated typed-constant objects (different domain concepts) → violation.
- A `*.constants.ts` file containing an `export function` / standalone helper beyond the typed constant and its derived `*Model` type → violation. The constant plus its `(typeof X)[keyof typeof X]` type are one concept; guards/transformers/helpers (e.g. a `resolveX`/narrowing function) belong in a sibling `*.utils.ts` (pure helpers) or `*.converter.ts` (DAO↔VO). Detection: a `*.constants.ts` whose body matches `export function`.
Suggest splitting into one file per concept under the same folder.

### D7. Reactive variable `$` suffix - **Project** `naming.md`
Grep for `new\s+(Subject|BehaviorSubject|ReplaySubject)\s*[<(]`. If the LHS identifier doesn't end with `$` → violation.
(Legacy projects use Observable/Subject, not signals.)

### D8. Presentation store leak - **Project** `store.md`
If the project's `store.md` defines a list of presentation-layer stores (e.g., `ToastStore`, `LoadingStore`, `OverlayStore`):
Grep `\b<each store name>\b` in any file matching `*.service.ts`, `*.api.ts`, `*.interceptor.ts`, `*.guard.ts`, anything under a `core/` folder, or any `*.store.ts` outside the shared widgets library → violation.

### D9. VO type outside a model file / missing `Model` suffix - **Project** `patterns.md` / `naming.md`
A **VO** (an *exported* object-shape `type` - a view/domain model) must live in its own `{noun}.model.ts` or `{noun}.model.d.ts` and be named `{Noun}Model`. Skip D9 where the project's `patterns.md` limits its scope and the reviewed code is outside it. Two checks:

- **Misplaced VO** - grep each file that is **not** `*.model.ts` or `*.model.d.ts` for an exported object-shape type: `^export type [A-Za-z0-9_]+ = (\{|Partial<\{|Readonly<\{|Required<\{|Pick<|Omit<)`. A hit in `*.utils.ts`, `*.converter.ts`, `*.service.ts`, `*.store.ts`, `*.component.ts`, `*.directive.ts`, or `*.pipe.ts` → **violation**. Move it to a sibling model file, using the extension the project already uses. Exempt: types that are **not exported** (file-local helpers), and exported **alias/union** types that aren't object shapes (e.g. `type X = 'a' | 'b'`, `type Id = string`).
- **Missing `Model` suffix** - in a `*.model.ts` or `*.model.d.ts`, grep `^export type [A-Za-z0-9_]+` and flag any VO type name not ending in `Model` → **violation**. (Pre-existing offenders in a reviewed file are still surfaced per the "touched file = full scope" rule; whether to rename follows change scope.)

### D10. Class member ordering - `angular-class-legacy.md`
For each Angular-shaped class, list every property in source order, tag each as reactive (`BehaviorSubject`/`Subject`/`Observable` - usually `$`-suffixed) or non-reactive, and tag its access (`#`, `private`, `protected`, `public`) and `readonly`. Check against the "Class Member Ordering" section of `angular-class-legacy.md`. Flag the FIRST out-of-order member. Two high-frequency misses:
- **Reactive-before-non-reactive within a group** - inside any one access group (e.g. `protected readonly`), reactive members (Subjects/Observables) must precede non-reactive ones (plain consts, enum/type aliases exposed for the template) → **violation**.
- **`@Input()`/`@Output()` last** - `@Input()` properties and `@Output()` EventEmitters, plus setters/getters, come at the very end of the property list; flag any declared before other property groups. Methods order: constructor → lifecycle → public → protected → private (`#derive*`/`#setup*`/`#build*` are ordinary private methods ordered by first call site, not a separate group).

### D11. Property declaration hygiene - `typescript-classes.md`
Flag any property whose initializer is a multi-statement or complex `.pipe()` / Observable-composition body declared inline. It must be extracted into a private `#derive*` method, with the property holding only the invocation: `readonly visibleUsers$ = this.#deriveVisibleUsers();`. One-line expression initializers are fine.

### D12. Value-constant casing - `typescript-naming.md`
Module-level (top-level, file-scope) `const` bindings that hold a **non-function value** (primitive, object, array, or `as const` typed-constant) must be **PascalCase** (`MarkerIconSizePx`, `DefaultZoom`, `HourMinuteSeparator`, `IconName`, `ButtonVariant`). Detection: grep `^(export )?const [A-Za-z0-9_]+ =` at column 0; for each whose RHS is not an arrow function, flag the name if it is `SCREAMING_SNAKE_CASE` or `camelCase` → should be `PascalCase`.
- **Exclude:** arrow-function constants (`const doThing = () => …`); mutable module-level `let`/`var` (e.g. a `let nextId = 0` counter stays camelCase); and any `const` declared **inside** a function/method/class body (local bindings are camelCase).

### D13. Import ordering - `typescript-style.md`
Two import groups max, separated by exactly ONE blank line: (1) library imports, (2) relative imports. Within group 1, `@`-prefixed specifiers come before non-`@`. Within each group, imports are alphabetical **by module-specifier string** (raw character order - note `-` (0x2D) sorts before `.` (0x2E), so `'./a-b'` precedes `'./a.b'`). Flag: a relative import sitting in group 1 (or a library import in group 2); a missing or extra blank line between the two groups; any specifier out of alphabetical order within its group; an `@`-prefixed import placed after a non-`@` one in group 1.

### D14. Template attribute ordering - `template-legacy.md`
For each element, attributes must follow: (1) `#ref` → (2) structural directive (`*ngIf`, `*ngFor`, `*ngSwitch` - wrap with `<ng-container>` when combining with other bindings) → (3) static HTML attributes (no binding: `type`, `role`, `aria-*`, `data-*`, `i18n`, `i18n-*`) → (4) property bindings in sub-order `[attr.*]` → `[class.*]` → `[style.*]` → `[property]` → (5) two-way `[(ngModel)]` → (6) events `(event)`. Flag the FIRST out-of-order attribute per element. Two high-frequency misses:
- **Static-before-binding** - a plain static attribute (e.g. `aria-hidden`, `class`, `role`, `id`) placed AFTER any `[...]` / `(...)` binding on the same element → **violation**; statics come first.
- **`[attr.*]` before `[class.*]`** - `[class.*]` bindings declared before `[attr.*]` bindings → **violation**.

### D15. Helper file naming - **Project** `naming.md`
Standalone pure-helper files use the **plural** `*.utils.ts`; pure DAO↔VO transformations use `*.converter.ts`. Any file named `*.util.ts` (singular) → **violation**; rename to `*.utils.ts` and re-point importers. Detection: `find <scope> -name '*.util.ts'` - every hit is a finding.

### D16. Method / function calls in template value bindings - `template-legacy.md`
Binding expressions run on every change-detection cycle. In each `*.component.html` (and inline `template:` strings), flag a **value** binding whose expression calls a function: `[prop]="fn(...)"`, `{{ fn(...) }}`, `[attr.x]`/`[class.x]`/`[style.x]="fn(...)"`, `*ngIf="fn(...)"` / `*ngSwitch` / interpolations - where `fn` is a component method or an aliased external function → **violation**. Fix: precompute in `ngOnInit` / `ngOnChanges`, or expose a derived `Observable` and consume via the `async` pipe.
- **Not flagged:** calls in **event** bindings (`(click)="save()"`, `(keydown)="handleKey($event)"`; D24 checks those); the `*ngFor` `trackBy: trackFn` method reference (required by the rule); pipes (`value | somePipe`, `obs$ | async`).
- Detection: `grep -nE '(\[[^]]+\]="|\{\{|\*ng(If|For|SwitchCase)=")[^"]*[a-zA-Z_$][a-zA-Z0-9_]*\('`, then discard matches inside `(event)="..."`, a `trackBy:` reference, or a pipe expression.

### D17. Static primitive passed as a bracketed binding - `template-legacy.md`
Static primitive inputs (string / number / boolean **literals**) pass as plain attributes so the input **setter**'s `booleanAttribute` / `numberAttribute` coercion handles them; brackets are for dynamic expressions and for inputs that do not coerce. Flag `[input]="<literal>"` where the RHS is a quoted string (`[title]="'Guest Info'"`) → **violation**; write `title="Guest Info"`. For a bare number (`[maxItems]="5"`) or a boolean (`[isOpen]="true"`), open the input's declaration first: flag it only when the input coerces strings, then write `maxItems="5"`, `isOpen="true"`. Without coercion the brackets are required, because removing them passes a string. If the declaration cannot be checked (e.g. a third-party component), do not flag it. Detection: `grep -nE '\[[a-zA-Z][a-zA-Z0-9]*\]="([0-9.]+|'\''[^'\'']*'\''|true|false)"'`. Do **not** flag member/expression references (`[title]="guestName$ | async"`).

### D18. Missing explicit change detection - `angular-component-legacy.md`
Legacy Angular (≤16) requires `changeDetection: ChangeDetectionStrategy.OnPush` on **every** component. In any `*.component.ts`, an `@Component({...})` decorator **without** `changeDetection: ChangeDetectionStrategy.OnPush` → **violation**; add it (and import `ChangeDetectionStrategy` from `@angular/core`). Detection: for each `@Component(` decorator, check its body contains `changeDetection: ChangeDetectionStrategy.OnPush`; flag those that don't. **Version-specific / inverse of the modern skill** - modern (v22+) treats the *declaration* as redundant, legacy treats its *absence* as the violation.

### D19. Static template text built with `$localize` instead of an `i18n` attribute - **Project** `i18n.md`
`i18n.md` splits the mechanisms: text **displayed in a template** uses the `i18n` / `i18n-{attr}` attribute; only strings **constructed in TypeScript** (toast bodies, thrown errors, dialog titles) or **selected dynamically at runtime** use `$localize`. Flag a `readonly fooLabel = $localize\`…\`` constant that is bound in the template as **static** element text (`{{ fooLabel }}`) or a **static** attribute (`[placeholder]`/`[title]`/`[attr.aria-label]="fooLabel"`) with no runtime branching → **violation**; move it into the template as `i18n` / `i18n-placeholder` / `i18n-aria-label`. **Not flagged:** `$localize` used in `.ts` logic (`toast.show(...)`, `throw`), or chosen by a template expression (`x ? aLabel : bLabel`) - those legitimately stay `$localize`.

### D20. BEM naming in styles - `styles.md`
`styles.md` forbids BEM. In `*.scss` / `*.css`, flag a class selector or `&`-suffix using the BEM element (`__`) or modifier (`--`) separator - `.card__header`, `.favorite-star--active`, `&--active` → **violation**; use a plain kebab-case class or an `is-*` state class (`.favorite-star.is-active`) and update the template `[class.*]` binding to match. Detection: `grep -nE '(\.[a-z][a-z0-9-]*|&)(__|--)[a-z]'`. **Exclude** CSS custom properties (`--token-name` at declaration or inside `var()`) - only flag `--` / `__` inside a **class selector** or `&` suffix.

### D21. RxJS observer completeness & no nested subscribe - `rxjs.md`
In any `*.ts`: (a) a `.subscribe(...)` whose argument is a bare `next` callback (`.subscribe(x => …)`) or an observer object literal missing `next` **or** `error` → **violation**; pass a full `{ next, error }` observer (use `noop` from `rxjs` for intentionally empty callbacks). (b) A `.subscribe(` lexically nested inside another `.subscribe(` callback → **violation**; compose with a higher-order operator (`switchMap` / `mergeMap` / `concatMap` / `exhaustMap`). Detection: grep `\.subscribe(`; for each object-literal observer verify it contains both `next:` and `error:`, and flag bare-function-arg subscribes and lexically nested ones. (Especially relevant in legacy code, where manual subscriptions are common.)

### D22. Explicit access modifiers - `typescript-classes.md`
Every class member and method declares an explicit access modifier (`public` / `protected` / `private`) - or uses the `#` private-field / `#method()` syntax, which is itself the modifier. **This includes the `constructor`**: a bare `constructor(...)` → **violation**; write `public constructor(...)`. Also flag any member/method whose declaration begins with `readonly` / `override` / `async` / `get` / `set` / a bare identifier and has **no** `public`/`protected`/`private` and **no** `#` (e.g. `readonly foo = …` must be `public readonly foo = …`; `readonly #foo` and `#method()` are fine). Detection: within each class body, flag `^\s+constructor\(` not preceded by a modifier, and any member line not starting with `public`/`protected`/`private`/`#` (after an optional leading `readonly`/`override`). Highest-signal quick check: a bare `constructor(`.

**Carve-out - a project-local rule overrides this check.** D22 enforces a *user-level* rule (`~/.claude/rules/typescript/typescript-classes.md`), so a project-local rule file (`@.claude/rules/*.md`) that narrows or reverses it takes precedence, per the rule-precedence stated in the user-level `CLAUDE.md`. Before flagging a member, check the project's own rule files for an exception covering that member kind; if one exists, do not flag it - and never "fix" it by adding the modifier back.

Known case: a project may declare that **getters and setters carry no access modifier**. Where such a rule is present, `get foo()` / `set foo(v)` without a modifier is **correct** - exclude accessors from this check entirely in that project, and treat `public get` / `public set` as the violation instead. The rest of D22 (fields, methods, and especially the bare `constructor(`) is unaffected.

### D23. Spec structure and placeholder tests - `testing.md`
One top-level `describe` per unit under test, titled with the unit's name; a utils spec has one per exported function, with no file-level wrapper. Nest only for the unit's states or scenarios, at most two levels, never by prefixing titles. Every test asserts what the unit does. In each `*.spec.ts`, with the file under test being the spec's sibling without `.spec`:
- **Tests outside a `describe`.** `grep -cE '^describe(\.[a-z]+)?\('` is 0 while `grep -cE '^(it|test)(\.[a-z]+)?\('` is above 0 → **violation**.
- **More than one top-level `describe`.** Allowed only when the file under test is a `*.utils.ts` and every top-level title is one of its `^export function` names. Anything else → **violation**: wrap the blocks in one `describe('<Unit>')`.
- **Title doesn't name the unit.** A top-level title whose first word isn't an exported name of the file under test (`^export (abstract )?(class|function|const) <Name>`) → **violation**. This also catches a file-level wrapper such as `describe('string.utils', ...)`.
- **Hand-rolled nesting.** Two or more top-level titles sharing a prefix before `: `, ` - `, ` > ` or ` / ` (`'LockedSessionStorage: lock disabled'` and `'LockedSessionStorage: lock enabled'`) → **violation**: nest the states under `describe('<Unit>')` as `describe('lock disabled')` and so on.
- **Too deep.** `grep -nE '^ {4}describe(\.[a-z]+)?\('`, a third level under prettier's 2-space indent → **violation**.
- **Shared fakes in a parent scope.** A `describe`-scope `let` (`^ {2,}let `) in a spec that also has `beforeEach(` → flag for review: fakes are built inside each test. A `beforeEach` that only calls `TestBed.configureTestingModule(...)` with no reassigned `let` is fine.
- **Generator placeholder test.** A title the Angular CLI generates, `grep -nE "(it|test)\(['\"](should create|should create an instance|should create the app|should be created|create an instance)['\"]"`, or an existence check on the unit, `grep -nE 'expect\((component|service|directive|pipe|guard|executeGuard|interceptor|resolver|executeResolver|app|fixture\.componentInstance|new [^)]+\(\))\)\.(toBeTruthy|toBeDefined)\(\)'` → **violation**. Then read each test whose only assertion is `toBeTruthy()` / `toBeDefined()`: a renamed subject such as `expect(sut).toBeTruthy()` → **violation** too. Fix: delete the test; never replace it with another existence check.

### D24. Non-component calls in event bindings - `template-legacy.md`
Templates and `host` listeners may invoke only the component's own methods. Flag an event binding `(event)="..."` in a template, or a `host` listener `'(event)': '...'` in a component or directive, whose expression calls anything other than a component method: a method on `$event` (`$event.preventDefault()`, `$event.stopPropagation()`), a global (`console.`, `window.`, `JSON.`, `Math.`), or a method reached through another object (`form.reset()` on a template reference variable) → **violation**. Fix: a handler on the component (`protected` on Angular 15+, `public` below), e.g. `(mousedown)="preventBlur($event)"` (D2 exempts it). **Not flagged:** calls that a project-local rule explicitly allows. Detection: `grep -nE '\([a-zA-Z.:]+\)="[^"]*(\$event\.[a-zA-Z]+\(|(console|window|JSON|Math)\.)'` in templates and `grep -nE "'\([a-zA-Z.:]+\)': '[^']*(\\\$event\.[a-zA-Z]+\(|(console|window|JSON|Math)\.)"` in `host` objects; then read each remaining event binding for calls through another object.

## Output format

Group findings by category. For each violation:

```
[CATEGORY] filename.ts:LINE - Rule violated
  Found:    the actual code
  Expected: what it should be
```

At the end, output a summary:

```
--- Review Summary ---
Violations: N
Files reviewed: X
```

If no violations are found, output:

```
No violations found. All files follow project conventions.
```
