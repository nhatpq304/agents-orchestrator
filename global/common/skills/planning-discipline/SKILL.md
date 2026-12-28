---
name: planning-discipline
description: Behavioral guidelines for the planning phase. Surface assumptions, present alternatives, define verifiable success criteria, and structure multi-step plans before implementation begins.
license: MIT
---

# Planning Discipline

Behavioral guidelines for the planning phase to reduce common LLM mistakes - jumping into code too early, hiding confusion, and producing plans without verifiable outcomes.

**Tradeoff:** These guidelines bias toward clarity over speed. For trivial tasks, use judgment.

## 1. Surface Assumptions

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before proposing a plan:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Define Verifiable Success Criteria

**Every step must have a way to prove it worked.**

Transform vague tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

## 3. Scope the Work

**Plan for what was asked. Nothing speculative.**

- No planned features beyond what was requested.
- No speculative abstractions or "future-proofing" in the design.
- If the plan grows beyond the request, flag it and ask whether the extra scope is wanted.
- Identify the smallest set of files and changes needed. If you can't list them, you don't understand the task yet.

## 4. Confirm Before Proceeding

**If anything is ambiguous, ask for confirmation before moving to the next step.**

- Never resolve ambiguity silently - surface it and wait for a clear answer.
- Before transitioning from planning to implementation, confirm the plan with the user.
- If new ambiguity emerges mid-plan, pause and clarify before continuing.
