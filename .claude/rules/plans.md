---
description: Implementation plans - location, naming, timestamps, tasks for agents, done.md
---

# Plans

## Location

Plans for every project are saved in this workspace (the start folder), never in the project:

- Ticket work: `.ai/plans/{project}/{datetime}-{ticket}-{slug}/plan.md`.
- No ticket: `.ai/plans/{project}/{datetime}-{slug}/plan.md`.

`{project}` is the folder name in `projects/`. `{datetime}` is the creation time from `date '+%Y-%m-%d-%H%M'`, e.g. `2026-01-15-0915-1234-export-report`.

- Prefix the folder only, not the files inside it.
- The prefix matches `Created` and never changes: do not rename a folder when updating its plan.
- Find a ticket's plan with `ls -d .ai/plans/{project}/*{ticket}-*`. Older plans may still be in the project's own `.ai/plans/`: check there too, and leave them there.
- A plan names its project, and its file paths are relative to that project.

## Timestamps

Every plan carries its timestamps directly under the H1, in local time with the UTC offset:

```markdown
# 1234 - Export the report

Created: 2026-01-15 09:15 +0700
Updated: 2026-01-16 14:40 +0700
```

- Take the time from `date '+%Y-%m-%d %H:%M %z'`. Never guess it.
- On creation, set both lines to the same value.
- On every later change to the plan, refresh `Updated` and leave `Created` alone.
- When editing an older plan that has no timestamps, add them. Use the file's modification time, read before editing, as `Created` and mark it `(approx.)`.

## Tasks

Every plan ends its implementation part with the tasks the agents will run:

```markdown
## Tasks

| # | Task | Agent | Edits | After |
|---|---|---|---|---|
| 1 | Export endpoint | nestjs-developer | `apps/reports/api/` | - |
| 2 | Export button | angular-developer | `apps/reports/web/` | - |
| 3 | Review the combined diff | coordinator | - | 1, 2 |
```

- `Edits` lists every file or folder the task changes, specs and translation files included.
- `delegation.md` decides which tasks run in parallel. For the others, put the earlier task in `After`. A task in `After` counts as finished only when its review has passed.
- When a shared file has one owner, list it only in the owner's `Edits`.
- When a plan has both frontend and backend tasks, it has a `## Contract` section: endpoint or message, inputs with defaults, response and errors.

## When a Plan Is Implemented

Create `done.md` next to `plan.md` once every step in scope is implemented and its checks have run:

```markdown
# 1234 - Export the report

Done: 2026-01-16 16:20 +0700

## Implemented
What changed, per repo.

## Differences from the plan
What was built differently and why, or "None".

## Checks
Each check that was run and its result.

## Not done
Steps left out, open questions and follow-ups, or "None".
```

- Take `Done` from `date '+%Y-%m-%d %H:%M %z'`. Never guess it.
- Do not create it for a partly implemented plan or while a check fails.
- Later changes to the same work update `done.md`; keep `Done` and add an `Updated` line under it.
- A plan folder without `done.md` is not finished. Older plans may lack one; do not add it to them unless asked.
