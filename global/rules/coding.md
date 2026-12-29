---
description: Universal programming discipline - nesting, class hygiene, helpers, comments, naming principles
---

# Coding Discipline

Language-agnostic rules that apply to any codebase.

## Nesting and Early Returns

Avoid deeply nested branches. Two levels of `if` / `for` / `while` nesting is normal; three is a smell; four or more almost always has a flatter rewrite:

- **Guard clauses** - exit early for invalid or edge cases; keep the happy path flat and left-aligned.
- **Named conditions** - extract complex boolean expressions into named variables or predicate functions.
- **Lookup tables** - replace `if / else if` chains that dispatch on a value with a handler map.
- **Smaller functions** - deep nesting usually signals that one function is doing too much.
- **No nested ternaries** - a single-level ternary is fine; nesting them is worse than nesting `if`.

## Class State Hygiene

- A method or function that does not reference `this` must not live inside a class. Extract it as a standalone function.
  - **Exception:** an event handler that the class's own view binds by name (an Angular template `(event)` binding or `host` listener) stays a method even when it doesn't reference `this`, e.g. `protected preventBlur(event: MouseEvent): void { event.preventDefault(); }`. Templates may invoke only the component's own methods, so the handler has no other home.
- Keep classes focused on state and behaviour that genuinely depends on instance context.

## Abstract Classes

- **Base-only classes must be `abstract`**, not merely marked with a `protected constructor`. Use `protected constructor` only for concrete classes that enforce factory/singleton construction.

## Helpers and Reuse

- Utility helpers are pure functions; at least one is exported.
- Max 3-5 pure helpers per utility file. Beyond that, split by topic.
- **Before writing a utility**, search the shared locations in the codebase for existing functions that already do the same thing. Reuse them.
- **When the same logic (3+ lines) appears in 2 or more files**, extract it into a shared utility. Don't duplicate.

## Function Purity

- A standalone (non-method) function is **pure** by default: its return value depends only on its arguments, with no I/O, no time or randomness, no reads or writes of global/app state, and no calls into injectable services or stores.
- A function that needs an injectable dependency is **effectful**. Passing the service in as a parameter does not launder the effect - it hides it behind an argument. Effectful logic belongs in a class (service/store method) or at the call site that already holds the dependency, never in a free helper.
- When a helper reaches for a service, stop: lift the call to the caller and pass the resolved *value* in, or move the function into the class that owns the dependency.
- Passing functions, comparators, or plain data as arguments is normal and unaffected - the constraint is on *hidden statefulness*, not parameter types.

## Code Comments

- **Never write comments in code**, including JSDoc and docstrings. The only exception is a `TODO` comment.
- Make the code explain itself: use a well-named method or variable instead. Put a non-obvious *why* in the commit message or PR description.
- Leave existing comments alone unless the code they describe changes.
- No commented-out code in commits.

## Naming

- **Identifiers must be self-explanatory.** A name is a contract; don't break it with abbreviations or generic labels like `data`, `info`, `manager`.
- **Regular functions start with a verb.** Name for what the function *does*, not what triggers it. No `onSomething` pattern for functions or methods. **Exception:** a more specific rule that sets a name pattern, such as for converters or arrow function constants.
- **Boolean properties/variables** prefix with `is` or `has`.
- **Boolean methods/functions** prefix with `is`, `has`, or `check`.
