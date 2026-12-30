---
description: Delegation - what to give an agent, when tasks run in parallel, file ownership, contract, review, work log
---

# Delegation

For the coordinator only. If you are a sub-agent, follow your brief instead.

## What to Delegate

- Give an agent a task only when it is substantial and you know how you will check the result. Put that check in the brief.
- Split a plan into tasks by the files each one edits, and list them in its `## Tasks` table (see `plans.md`).

## Before Starting

Compare every pair of tasks in the plan:

- Do they edit a common file?
- Does what one produces match what the other expects?
- Does the plan contradict itself or the user's decisions?

Fix the plan before starting any agent.

## Parallel or in Order

Run two tasks in parallel only when all of these are true. Otherwise, run them in order.

- They edit no common file, and neither needs the other's result. The same repo is fine.
- They share no other resource, such as a database, port or container.
- Shared groundwork (common types, migrations, the contract) is already done.
- Neither waits for a review or a decision from the user.
- Each can be tested by itself.

## Shared Files

- When parallel tasks need small changes in the same file (translations, `index.ts` barrels, shared types), give that file one owner.
- The other agents do not edit it. They report the change they need, and the owner or the coordinator applies it.
- When both tasks change the main logic of a file, run them in order.

## Contract

- When a task changes both frontend and backend, write the contract first, then start both developer agents at the same time with the same contract.
- The contract is frozen while they run. An agent that needs it changed stops and reports. Update the contract, then tell both agents.

## While Agents Run in Parallel

Say this in each brief:

- Which files the agent owns, and that other uncommitted changes in the repo may come from another agent.
- Run only the specs for its own files, not the full suite.
- Do not change git state, install packages or edit files outside the task.

## Review Before the Next Step

An agent's "done" is a claim. Do not start a task that depends on it, commit, or report it as done until its outcome is reviewed.

- The coordinator reviews by default: read the actual diff, not only the report, and compare it with the brief, the plan and the contract. Confirm that the check named in the brief ran and passed.
- Reject logic the brief did not ask for, such as a guard for an edge case nobody mentioned, even when it is correct. Send it back to be removed and have the case reported instead.
- Give the review to another agent when the diff is large, risky (migrations, auth, data loss) or needs stack knowledge. Never use the agent that wrote it. Give it the diff, the plan and the contract, not your own opinion, and tell it not to edit.
- For an investigation, check the evidence behind the conclusions the next step relies on.
- If the review finds a problem, send it back to the same agent, then review the fix. The next step waits.
- Tasks running in parallel do not wait for each other's review. Only the tasks that depend on the reviewed one do.
- Log the result, passed or failed, before starting the next step.

## After

- When all tasks are reviewed, review the combined diff against the plan and the contract, then have the full suites run once.
- After three failed attempts at the same task, stop and report to the user.

## Work Log

Keep one `log.md` per feature or ticket, next to its `plan.md`. Without a plan, create the folder as `plans.md` describes and put only the log in it. Questions and quick lookups need no log.

```markdown
# 1234 - Export the report

| Time | Who | Event |
|---|---|---|
| 2026-01-15 09:15 +0700 | coordinator | Plan written |
| 2026-01-15 09:40 +0700 | user | Approved the plan, terminal track |
| 2026-01-15 09:41 +0700 | nestjs-developer | Started: export endpoint |
| 2026-01-15 09:52 +0700 | nestjs-developer | Done: 6 files, 35 tests passed |
| 2026-01-15 09:58 +0700 | coordinator | Review passed: export endpoint |
```

- Add a line when it happens: a user decision, an agent started, finished, blocked or failed, a review result, a contract change, a commit, a push, a PR.
- One short line per event, with the ids that matter (commit, PR, file count, test result). Details stay in the plan and `done.md`.
- Only the coordinator writes it. Agents report; they do not edit the log.
- Take the time from `date '+%Y-%m-%d %H:%M %z'`. Never guess it; write `-` when it is unknown.
- Only add lines. Correct a mistake with a new line.
- Never log secrets or credentials.
- Read the log first when you resume a feature.
