# Mistakes Log

Every agent reports the mistakes it made and the errors it hit, including the ones it solved, so they are not repeated.

## What Counts

- A mistake of your own: a wrong assumption, a rule you broke, a misread brief, or work that had to be redone. It counts whoever found it: you, a review, a test or the user.
- A command, tool, build, test or environment failure that was not expected.
- An action that was blocked or denied.

Leave out a test that fails on purpose before its fix, a search with no results, and a retry that worked with nothing changed.

## Agents: Submit

End every report with a `## Mistakes` section, also when the task failed or stopped early. Write "None" when there were none. One entry per mistake or error:

```markdown
### Added a helper that already existed
- Mistake: wrote a new date formatter; the review found the same one in the shared utilities
- Cause: did not search the shared folder first
- Fix: removed it and used the existing one
- Status: solved

### Specs fail on the linked path
- Command: `npx jest export.service.spec.ts`
- Error: `Cannot find module '@app/common'`
- Cause: the path mapping does not resolve through the link
- Fix: ran it from the real path
- Status: solved
```

- Use `Mistake` for your own mistake, and `Command` and `Error` for a failure.
- `Error` is the exact message, at most 10 lines: the first error, not the whole output.
- Write "unknown" for a cause you did not confirm. Do not guess.
- `Status` is `solved`, `worked around` or `open`.
- Group repeats of the same error into one entry with a count.
- Never include secrets, tokens, connection strings or personal data. Replace them with `<redacted>`.
- Do not write to the mistakes log yourself.

## Coordinator: Record

Save the entries in this workspace when the report arrives, in one log per feature or ticket: `.ai/mistakes/{project}/{datetime}-{slug}.md`. Use the plan folder's name when there is a plan; otherwise name it as `plans.md` describes for plan folders. Add your own mistakes too, and any mistake that you or the user found in an agent's work after its report.

- Put `Logged: {time} | {agent} | {ticket or task}` under each entry's heading. Take the time from `date '+%Y-%m-%d %H:%M %z'`.
- If the mistake is already in an open log, add a `Seen again:` line with the time and agent to that entry instead of a new one.
- `.done.md` means reviewed and resolved: do not add to that log. If the mistake is in one, its rule did not work: write a new entry that names the done log.
- If the feature's log is already done, start a new one with the current time.
- If a report has no `## Mistakes` section, ask the agent for it.
- Tell the user about `open` errors. When a mistake is seen again, suggest running `/review-mistakes`, which turns the logs into rules in `.claude/rules/mistake-fixes/`.
- Before briefing an agent, check the project's open logs and put the known mistakes and errors that match the task in the brief.
