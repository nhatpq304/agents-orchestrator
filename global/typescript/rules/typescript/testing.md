---
description: Unit test discipline - spec placement, describe structure, meaningful assertions, test braces, fakes, waiting, spec comments
paths:
  - "**/*.spec.ts"
  - "**/*.fixture.ts"
---

# Unit Tests

Runner-agnostic: these rules hold for Jasmine/Karma, Jest, and Vitest alike. Runner APIs, test configuration, and shared test helpers are project specifics and belong in the project's own `testing.md`.

## Placement

- A spec lives beside the file it tests, named after it with `.spec` before the extension (`booking.utils.ts` → `booking.utils.spec.ts`).

## Structure

- One top-level `describe` per unit under test, titled with the unit's exported name. A utils spec has one top-level `describe` per exported function, with no file-level wrapper.
- Nest a `describe` only for the unit's states or scenarios, at most two levels deep. Never fake nesting by prefixing titles (`'BookingStore: when empty'`, `'BookingStore: when full'`); nest `describe('when empty')` under `describe('BookingStore')` instead.
- Build fakes inside each test. A `describe`-scope `let` reassigned in `beforeEach` shares state across tests and hides what each one depends on. A `beforeEach` that only configures the test module (such as `TestBed.configureTestingModule(...)`) is fine.

```typescript
// correct
describe('formatBookingCode', () => {
  it('upper-cases the code', () => {
    expect(formatBookingCode('ab12')).toBe('AB12');
  });
});

describe('BookingStore', () => {
  describe('when empty', () => {
    it('reports no selection', () => {
      const store = createBookingStore();

      expect(store.selected()).toBeNull();
    });
  });
});

// incorrect
describe('booking.utils', () => { /* ... */ });            // file-level wrapper
describe('BookingStore: when empty', () => { /* ... */ }); // hand-rolled nesting
```

## Assertions

- Every test asserts what the unit does. Never keep a generator's placeholder test (`it('should create', () => { expect(component).toBeTruthy(); })` and its `should be created` / `create an instance` variants): it passes for any unit that constructs.

## Braces

- A test-structure callback (`describe`, `it`, `it.each`, and the `beforeEach` / `afterEach` / `beforeAll` / `afterAll` hooks) keeps its braces even with one statement. This overrides the expression-body rule in `typescript-style.md`: a test is a procedure, adding an assertion shouldn't reshape it, and a runner may treat a value returned from a hook as a promise to await or a cleanup to run.
- Every other callback in a spec (`map`, fake implementations, Promise callbacks, wait helpers) follows the expression-body rule.

## Fakes and Fixtures

- A fake that one spec uses stays in that spec. When a second spec needs it, move it to a `*.fixture.ts` beside both rather than copying it; its helper types stay file-local (not exported).

## Waiting

- Wait on outcomes (the runner's wait-for helper, or a promise the fake resolves), never on a fixed delay. A zero-delay macrotask yield that proves something did *not* happen is not a fixed delay.

## Comments

- Spec comments state why an assertion exists, never the history of the test.
