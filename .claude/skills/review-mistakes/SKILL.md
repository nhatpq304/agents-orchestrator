---
name: review-mistakes
description: Use to review the mistake logs in .ai/mistakes/ and turn them into rules, merged into an existing rule where one fits - "review the mistakes", "review mistake logs", "create rules from the mistakes". Marks each resolved log as .done.md.
---

# Review mistake logs

The goal is to prevent an error before any code or command is written, and to cut retries. Judge every rule by that: would an agent that read it first have avoided the error?

Run this from the main session in the start folder. Running it is the user's approval to change files in this repo's `.claude/rules/` and to update the logs. Everything else needs a yes first: `~/.claude/` (then update `global/` too), agents, skills, hooks and a project's own files. Show the exact text you want to add and where.

## 1. Collect

- Review the logs in `$ARGUMENTS` (a project or a file). If none are given, take every open log: `find .ai/mistakes -name '*.md' ! -name '*.done.md'`. Skip ignored projects unless the user names one.
- If there are none, say so and stop.
- Read every file in `.claude/rules/mistake-fixes/`.

## 2. Decide per entry

Group entries with the same cause across all logs. Start with the groups that cost the most: the most `Attempts` and `Seen again` lines. Older entries have no `Attempts` or `Prevent` line.

For each group, search the existing rules for one on the same topic before you think of a new one. Prefer changing an existing rule: agents already read it, and one topic stays in one place. Look here:

1. `.claude/rules/` in this repo, `mistake-fixes/` included, and the agent definitions
2. `~/.claude/CLAUDE.md`, `~/.claude/rules/` and the rules of the Angular tiers
3. the project's `CLAUDE.md` and `.claude/`, for a mistake that only applies to that project

Then take the first outcome that fits:

| Situation | Outcome |
|---|---|
| The cause is unknown or the status is `open` | investigate if a few read-only commands settle it; otherwise leave it unresolved |
| A one-off that a rule would not prevent | no rule; note why |
| A hook could block it automatically | propose the hook: it works even when a rule is forgotten |
| A rule already covers it but did not prevent it | rewrite that rule: clearer, more specific, or with `paths` that match |
| An existing rule or file has the same topic | merge the fix into it, as an added line, exception or example |
| It only applies to one project and no file there fits | propose a new rule for that project's own `.claude/` |
| Nothing fits | create a rule in `.claude/rules/mistake-fixes/` (step 3), starting from the entry's `Prevent` line |

Check the claimed cause against the code or config before writing a rule from it. A wrong cause makes a wrong rule.

## 3. Write the rules

- When merging, follow the style and length of the file you merge into, and put the fix next to the line it belongs to. The next points are for `mistake-fixes/`.
- One file per topic, such as `shell-commands.md` or `test-runs.md`, not per log. Create a file only when no existing one fits.
- Start each rule with when it applies, such as "Before writing a DTO" or "Before running `az`", and put the check before the action. Write a rule for after the error only when nothing could have prevented it.
- Give each rule its own heading: when and what to do, the reason in one or two sentences, then a short wrong/right example when a command or code shows it better. Leave out the story of the mistake.
- Run or check an example before you add it, and use invented names in it.
- A file without `paths` loads in every session, so keep it under about 80 lines.
- Use the format of the other rule files. Add `paths` only when the rule matters just for certain file types; without it the rule loads every time.
- Follow `no-names.md`: these files are committed, the logs are not.

````markdown
---
description: <topic> - <what the rules cover>
---

# Mistake Fixes - <Topic>

## Before <action>: <what to do>

<The reason, in one or two sentences.>

```bash
# Wrong
<command that failed>

# Right
<command that works>
```
````

## 4. Compare with the existing rules

Compare every rule in `mistake-fixes/`, old and new, with the others there and with the places listed in step 2:

| Found | Do |
|---|---|
| The same rule in two places | keep the one agents read first for that task, and remove the other |
| A `mistake-fixes/` rule whose topic now has a file elsewhere | merge it there and remove it here |
| Two rules that contradict each other | keep the one the code, the config or the user's latest decision supports; ask the user when that does not settle it |
| A rule that is out of date | correct or remove it |

Delete a `mistake-fixes/` file when its last rule is gone, and update the `Resolved:` lines that name a rule you moved or removed. Changes outside this repo's `.claude/rules/` still need a yes first.

## 5. Mark the logs

Add a line under each reviewed entry:

`Resolved: {time} | {rule file, or why no rule is needed}`

Take the time from `date '+%Y-%m-%d %H:%M %z'`.

- An entry that needs the user's decision stays unresolved until they decide.
- At the end of the review, rename every reviewed log from `{name}.md` to `{name}.done.md`. Never overwrite an existing file.
- If a log still has unresolved entries, first move them, unchanged, to one new log for the project: `.ai/mistakes/{project}/{datetime}-open.md`, with a `From:` line under each heading that names the old log. If the project's only open log is already an `-open.md` file and nothing in it was resolved, leave it as it is.

## 6. Report

List the rules merged, added, changed or removed with their files, the overlaps and contradictions found, the logs marked done, the entries still unresolved and why, and the changes that need the user's decision. Do not commit unless asked.
